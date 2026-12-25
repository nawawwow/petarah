import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, users } from "@/db";
import { issueOtpChallenge } from "@/lib/auth/otp";
import { normalizeAndHashEmail } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { handleApiError } from "@/lib/errors";

const loginSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  try {
    const body = loginSchema.parse(await request.json());
    const env = getServerEnv();
    const db = getDb();
    const normalizedEmail = body.email.trim().toLowerCase();
    const emailHash = normalizeAndHashEmail(normalizedEmail, env.SESSION_SECRET);

    const [account] = await db
      .select({ id: users.id, status: users.status })
      .from(users)
      .where(eq(users.emailHash, emailHash));

    if (account && account.status === "ACTIVE") {
      await issueOtpChallenge(normalizedEmail, "LOGIN");
    }

    // Generic 200 response prevents account enumeration.
    return NextResponse.json({
      otp_dispatched: true,
      message:
        "Jika email terdaftar sebagai akun aktif 18+, kode OTP 6 digit telah dikirim.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
