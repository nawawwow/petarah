import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb, sessions, users } from "@/db";
import { APP_CONFIG } from "@/lib/config";
import { generateSessionToken, hmacSha256Hex } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { Errors } from "@/lib/errors";

export interface AuthenticatedSession {
  sessionId: string;
  userId: string;
  status: "ACTIVE" | "DELETING" | "DELETED";
}

function hashToken(rawToken: string): string {
  return hmacSha256Hex(rawToken, getServerEnv().SESSION_SECRET);
}

export async function createSession(userId: string): Promise<{
  rawToken: string;
  expiresAt: Date;
}> {
  const db = getDb();
  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + APP_CONFIG.sessionTtlDays * 24 * 60 * 60 * 1000,
  );

  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
  });

  return { rawToken, expiresAt };
}

export function attachSessionCookie(
  response: NextResponse,
  rawToken: string,
  expiresAt: Date,
): void {
  response.cookies.set(APP_CONFIG.sessionCookieName, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(APP_CONFIG.sessionCookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getActiveSession(): Promise<AuthenticatedSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(APP_CONFIG.sessionCookieName)?.value;
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const [row] = await db
    .select({
      sessionId: sessions.id,
      userId: users.id,
      status: users.status,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.tokenHash, tokenHash),
        isNull(sessions.revokedAt),
        gt(sessions.expiresAt, now),
      ),
    );

  if (!row || row.status !== "ACTIVE") {
    return null;
  }

  return row;
}

export async function requireAdultSession(): Promise<AuthenticatedSession> {
  const session = await getActiveSession();
  if (!session) {
    throw Errors.unauthorized();
  }
  return session;
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(APP_CONFIG.sessionCookieName)?.value;
  if (!rawToken) return;

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  await db
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.tokenHash, tokenHash), isNull(sessions.revokedAt)));
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  const db = getDb();
  await db
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
}
