import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { consentLogs, getDb, users } from "@/db";
import { isAdult18Plus, parseIsoDate } from "@/lib/age-gate";
import { issueOtpChallenge } from "@/lib/auth/otp";
import {
  encryptField,
  hashIpAddress,
  normalizeAndHashEmail,
} from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { Errors, handleApiError } from "@/lib/errors";

const registerSchema = z.object({
  email: z.string().email(),
  date_of_birth: z.string().min(10).max(10),
  consent_accepted: z.literal(true),
  consent_version: z.string().min(1).max(64),
});

export async function POST(request: Request) {
  try {
    const body = registerSchema.parse(await request.json());
    if (!parseIsoDate(body.date_of_birth)) {
      throw Errors.badRequest("Format tanggal lahir harus YYYY-MM-DD yang valid.");
    }

    // Hard Age-Gate (>= 18 in Asia/Jakarta): zero DB rows written for minors.
    if (!isAdult18Plus(body.date_of_birth)) {
      throw Errors.ageGateUnder18();
    }

    const env = getServerEnv();
    const db = getDb();
    const normalizedEmail = body.email.trim().toLowerCase();
    const emailHash = normalizeAndHashEmail(normalizedEmail, env.SESSION_SECRET);

    const [existing] = await db
      .select({ id: users.id, status: users.status })
      .from(users)
      .where(eq(users.emailHash, emailHash));

    let userId: string;
    if (existing) {
      if (existing.status !== "ACTIVE") {
        throw Errors.forbidden(
          "Akun ini sedang dalam proses penghapusan atau tidak aktif.",
        );
      }
      userId = existing.id;
    } else {
      const [created] = await db
        .insert(users)
        .values({
          emailEncrypted: encryptField(normalizedEmail, env.PII_ENCRYPTION_KEY),
          emailHash,
          dobEncrypted: encryptField(body.date_of_birth, env.PII_ENCRYPTION_KEY),
          cohortSegment: "GAP_YEAR_ADULT",
          status: "ACTIVE",
        })
        .returning({ id: users.id });
      userId = created.id;
    }

    const forwarded = request.headers.get("x-forwarded-for") ?? "";
    const clientIp = forwarded.split(",")[0]?.trim() || "unknown";

    await db.insert(consentLogs).values({
      userId,
      consentType: "UU_PDP_PASAL_20",
      consentVersion: body.consent_version,
      ipHash: hashIpAddress(clientIp, env.SESSION_SECRET),
    });

    const delivery = await issueOtpChallenge(normalizedEmail, "LOGIN");

    return NextResponse.json(
      {
        otp_sent: delivery.delivered,
        provider: delivery.provider,
        message: "Kode OTP 6 digit telah dikirim untuk memverifikasi akun.",
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
