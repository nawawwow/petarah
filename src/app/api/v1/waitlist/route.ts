import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, waitlistLeads } from "@/db";
import { encryptField, normalizeAndHashEmail } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { handleApiError } from "@/lib/errors";

const waitlistSchema = z.object({
  email: z.string().email(),
  consent_accepted: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const body = waitlistSchema.parse(await request.json());
    const env = getServerEnv();
    const db = getDb();

    const normalizedEmail = body.email.trim().toLowerCase();
    const emailHash = normalizeAndHashEmail(normalizedEmail, env.SESSION_SECRET);
    const emailEncrypted = encryptField(normalizedEmail, env.PII_ENCRYPTION_KEY);

    await db
      .insert(waitlistLeads)
      .values({
        emailHash,
        emailEncrypted,
        interestPhase: "PHASE2_SMA",
        consentedAt: new Date(),
      })
      .onConflictDoNothing({ target: waitlistLeads.emailHash });

    return NextResponse.json(
      {
        recorded: true,
        interest_phase: "PHASE2_SMA",
        message:
          "Email kamu tercatat untuk pemberitahuan saat akses pelajar di bawah 18 tahun dibuka. Tidak ada tanggal lahir atau data asesmen yang disimpan.",
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
