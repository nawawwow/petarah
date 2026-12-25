import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { admissionProfiles, getDb, users } from "@/db";
import {
  ADMISSION_RULES_YEAR,
  computeEligibility2027,
} from "@/features/admissions/rules/2027";
import { computeAgeOnJuly1 } from "@/lib/age-gate";
import { requireAdultSession } from "@/lib/auth/session";
import { decryptField } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { Errors, handleApiError } from "@/lib/errors";

const profileSchema = z.object({
  pathway_status: z.enum(["GAP_YEAR", "YEAR1_UNDECIDED"]),
  school_type: z.enum(["SMA", "MA", "SMK", "MAK", "PAKET_C"]),
  graduation_year: z.number().int().min(2000).max(2030),
  passed_snbp_previously: z.boolean(),
  budget_band: z.enum(["LOW", "MID", "HIGH", "FLEXIBLE"]),
  region_code: z.string().min(2).max(16),
});

export async function PUT(request: Request) {
  try {
    const session = await requireAdultSession();
    const body = profileSchema.parse(await request.json());
    const env = getServerEnv();
    const db = getDb();

    const [user] = await db
      .select({ dobEncrypted: users.dobEncrypted })
      .from(users)
      .where(eq(users.id, session.userId));

    if (!user) {
      throw Errors.unauthorized();
    }

    const dobIso = decryptField(user.dobEncrypted, env.PII_ENCRYPTION_KEY);
    const ageOnJuly1 = computeAgeOnJuly1(dobIso, ADMISSION_RULES_YEAR);

    const eligibility = computeEligibility2027({
      pathwayStatus: body.pathway_status,
      schoolType: body.school_type,
      graduationYear: body.graduation_year,
      passedSnbpPreviously: body.passed_snbp_previously,
      ageOnJuly1,
    });

    await db
      .insert(admissionProfiles)
      .values({
        userId: session.userId,
        pathwayStatus: body.pathway_status,
        schoolType: body.school_type,
        graduationYear: body.graduation_year,
        passedSnbpPreviously: body.passed_snbp_previously,
        budgetBand: body.budget_band,
        regionCode: body.region_code,
        rulesYear: eligibility.rulesYear,
        snbtEligible: eligibility.snbtEligible,
        eligibilityReasonCode: eligibility.eligibilityReasonCode,
        allowedChannels: [...eligibility.allowedChannels],
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: admissionProfiles.userId,
        set: {
          pathwayStatus: body.pathway_status,
          schoolType: body.school_type,
          graduationYear: body.graduation_year,
          passedSnbpPreviously: body.passed_snbp_previously,
          budgetBand: body.budget_band,
          regionCode: body.region_code,
          rulesYear: eligibility.rulesYear,
          snbtEligible: eligibility.snbtEligible,
          eligibilityReasonCode: eligibility.eligibilityReasonCode,
          allowedChannels: [...eligibility.allowedChannels],
          updatedAt: new Date(),
        },
      });

    return NextResponse.json({
      rules_year: eligibility.rulesYear,
      snbt_eligible: eligibility.snbtEligible,
      eligibility_reason_code: eligibility.eligibilityReasonCode,
      allowed_channels: eligibility.allowedChannels,
      reminders: eligibility.reminders,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
