import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assessmentSessions, consentLogs, getDb } from "@/db";
import { requireAdultSession } from "@/lib/auth/session";
import { APP_CONFIG } from "@/lib/config";
import { hashIpAddress } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { handleApiError } from "@/lib/errors";

const createSessionSchema = z.object({
  disclaimer_accepted: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAdultSession();
    createSessionSchema.parse(await request.json());
    const db = getDb();
    const env = getServerEnv();

    const [existing] = await db
      .select()
      .from(assessmentSessions)
      .where(
        and(
          eq(assessmentSessions.userId, auth.userId),
          eq(assessmentSessions.status, "IN_PROGRESS"),
        ),
      )
      .orderBy(desc(assessmentSessions.updatedAt))
      .limit(1);

    if (existing) {
      return NextResponse.json({
        session_id: existing.id,
        status: existing.status,
        resumed: true,
        scoring_version: existing.scoringVersion,
        quality_flags: existing.qualityFlags,
        saved_layers: {
          riasec: Boolean(existing.riasecJson),
          bigfive: Boolean(existing.bigfiveJson),
          work_values: Boolean(existing.workValuesJson || existing.valuesWamJson),
          wam: Boolean(existing.wamJson || existing.valuesWamJson),
          adaptability: Boolean(existing.adaptabilityJson),
          academics: Boolean(existing.academicsJson),
        },
      });
    }

    const [created] = await db
      .insert(assessmentSessions)
      .values({
        userId: auth.userId,
        status: "IN_PROGRESS",
        scoringVersion: APP_CONFIG.scoringVersion,
        disclaimerAcceptedAt: new Date(),
        qualityFlags: [],
      })
      .returning();

    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    await db.insert(consentLogs).values({
      userId: auth.userId,
      consentType: "NON_CLINICAL_UU_23_2022",
      consentVersion: APP_CONFIG.disclaimerVersion,
      ipHash: hashIpAddress(clientIp, env.SESSION_SECRET),
    });

    return NextResponse.json({
      session_id: created.id,
      status: created.status,
      resumed: false,
      scoring_version: created.scoringVersion,
      quality_flags: [],
      saved_layers: {
        riasec: false,
        bigfive: false,
        work_values: false,
        wam: false,
        adaptability: false,
        academics: false,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
