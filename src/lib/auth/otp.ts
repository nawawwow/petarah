import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { getDb, otpChallenges } from "@/db";
import { getOtpAdapter, type OtpPurpose } from "@/lib/adapters/otp";
import { APP_CONFIG } from "@/lib/config";
import {
  generateOtpCode,
  hmacSha256Hex,
  normalizeAndHashEmail,
  timingSafeEqualHex,
} from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { Errors } from "@/lib/errors";

export async function issueOtpChallenge(
  email: string,
  purpose: OtpPurpose,
): Promise<{ delivered: boolean; provider: string }> {
  const env = getServerEnv();
  const db = getDb();
  const emailHash = normalizeAndHashEmail(email, env.SESSION_SECRET);
  const otpCode = generateOtpCode();
  const codeHash = hmacSha256Hex(otpCode, env.SESSION_SECRET);
  const expiresAt = new Date(
    Date.now() + APP_CONFIG.otpExpiryMinutes * 60 * 1000,
  );

  await db.insert(otpChallenges).values({
    emailHash,
    codeHash,
    purpose,
    expiresAt,
  });

  return getOtpAdapter().sendOtp({
    toEmail: email.trim().toLowerCase(),
    otpCode,
    purpose,
  });
}

export async function verifyAndConsumeOtp(
  email: string,
  otpCode: string,
  purpose: OtpPurpose,
): Promise<{ emailHash: string }> {
  const env = getServerEnv();
  const db = getDb();
  const emailHash = normalizeAndHashEmail(email, env.SESSION_SECRET);
  const candidateHash = hmacSha256Hex(otpCode, env.SESSION_SECRET);
  const now = new Date();

  const [challenge] = await db
    .select()
    .from(otpChallenges)
    .where(
      and(
        eq(otpChallenges.emailHash, emailHash),
        eq(otpChallenges.purpose, purpose),
        isNull(otpChallenges.consumedAt),
        gt(otpChallenges.expiresAt, now),
      ),
    )
    .orderBy(desc(otpChallenges.createdAt))
    .limit(1);

  if (!challenge) {
    throw Errors.unauthorized("Kode OTP tidak valid atau sudah kedaluwarsa.");
  }

  if (challenge.attempts >= APP_CONFIG.otpMaxAttempts) {
    throw Errors.unauthorized(
      "Batas percobaan OTP terlampaui. Silakan minta kode baru.",
    );
  }

  const matched = timingSafeEqualHex(challenge.codeHash, candidateHash);
  if (!matched) {
    await db
      .update(otpChallenges)
      .set({ attempts: challenge.attempts + 1 })
      .where(eq(otpChallenges.id, challenge.id));
    throw Errors.unauthorized("Kode OTP tidak cocok.");
  }

  await db
    .update(otpChallenges)
    .set({ consumedAt: now })
    .where(eq(otpChallenges.id, challenge.id));

  return { emailHash };
}
