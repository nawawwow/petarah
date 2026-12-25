import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, users } from "@/db";
import { verifyAndConsumeOtp } from "@/lib/auth/otp";
import { attachSessionCookie, createSession } from "@/lib/auth/session";
import { Errors, handleApiError } from "@/lib/errors";

const verifySchema = z.object({
  email: z.string().email(),
  otp_code: z.string().regex(/^[0-9]{6}$/, "OTP harus 6 digit angka"),
  purpose: z.enum(["LOGIN", "EXPORT", "DELETE"]),
});

export async function POST(request: Request) {
  try {
    const body = verifySchema.parse(await request.json());
    const { emailHash } = await verifyAndConsumeOtp(
      body.email,
      body.otp_code,
      body.purpose,
    );

    if (body.purpose !== "LOGIN") {
      return NextResponse.json({
        verified: true,
        purpose: body.purpose,
      });
    }

    const [user] = await dbLookupActiveUser(emailHash);
    if (!user || user.status !== "ACTIVE") {
      throw Errors.unauthorized("Akun aktif tidak ditemukan.");
    }

    const { rawToken, expiresAt } = await createSession(user.id);
    const response = NextResponse.json({
      authenticated: true,
      user_id: user.id,
    });
    attachSessionCookie(response, rawToken, expiresAt);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}

async function dbLookupActiveUser(emailHash: string) {
  return getDb()
    .select({ id: users.id, status: users.status })
    .from(users)
    .where(eq(users.emailHash, emailHash));
}
