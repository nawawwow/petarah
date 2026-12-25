import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  assessmentSessions,
  getDb,
  realityTestLogs,
  recommendationItems,
  recommendationSets,
} from "@/db";
import { isSessionPaid } from "@/features/recommendations/service";
import { requireAdultSession } from "@/lib/auth/session";
import { encryptField } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { Errors, handleApiError } from "@/lib/errors";

const patchLogSchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
  reflection_note: z.string().max(2000).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ logId: string }> },
) {
  try {
    const auth = await requireAdultSession();
    const { logId } = await context.params;
    const body = patchLogSchema.parse(await request.json());
    const db = getDb();
    const env = getServerEnv();

    const [logRow] = await db
      .select({
        id: realityTestLogs.id,
        userId: realityTestLogs.userId,
        sessionId: assessmentSessions.id,
      })
      .from(realityTestLogs)
      .innerJoin(
        recommendationItems,
        eq(realityTestLogs.itemId, recommendationItems.id),
      )
      .innerJoin(
        recommendationSets,
        eq(recommendationItems.setId, recommendationSets.id),
      )
      .innerJoin(
        assessmentSessions,
        eq(recommendationSets.sessionId, assessmentSessions.id),
      )
      .where(
        and(
          eq(realityTestLogs.id, logId),
          eq(realityTestLogs.userId, auth.userId),
        ),
      );

    if (!logRow) {
      throw Errors.notFound("Log uji realitas tidak ditemukan.");
    }

    const paid = await isSessionPaid(auth.userId, logRow.sessionId);
    if (!paid) {
      throw Errors.paymentRequired();
    }

    const updatedAt = new Date();
    const reflectionEncrypted =
      body.reflection_note === undefined
        ? undefined
        : body.reflection_note === null || body.reflection_note.trim() === ""
          ? null
          : encryptField(body.reflection_note.trim(), env.PII_ENCRYPTION_KEY);

    await db
      .update(realityTestLogs)
      .set({
        status: body.status,
        ...(reflectionEncrypted !== undefined ? { reflectionEncrypted } : {}),
        updatedAt,
      })
      .where(eq(realityTestLogs.id, logId));

    return NextResponse.json({
      log_id: logId,
      status: body.status,
      updated_at: updatedAt.toISOString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
