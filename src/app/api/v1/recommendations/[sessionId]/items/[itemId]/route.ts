import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  assessmentSessions,
  getDb,
  occupations,
  realityTestLogs,
  recommendationItems,
  recommendationSets,
  studyPrograms,
} from "@/db";
import { buildDefaultMissions } from "@/features/reality-test/missions";
import { isSessionPaid } from "@/features/recommendations/service";
import { requireAdultSession } from "@/lib/auth/session";
import { Errors, handleApiError } from "@/lib/errors";

const toggleSaveSchema = z.object({
  is_saved: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ sessionId: string; itemId: string }> },
) {
  try {
    const auth = await requireAdultSession();
    const { sessionId, itemId } = await context.params;
    const body = toggleSaveSchema.parse(await request.json());
    const db = getDb();

    const [row] = await db
      .select({
        itemId: recommendationItems.id,
        rank: recommendationItems.rank,
        isUnlocked: recommendationItems.isUnlocked,
        occTitle: occupations.titleId,
        progTitle: studyPrograms.nameId,
      })
      .from(recommendationItems)
      .innerJoin(
        recommendationSets,
        eq(recommendationItems.setId, recommendationSets.id),
      )
      .innerJoin(
        assessmentSessions,
        eq(recommendationSets.sessionId, assessmentSessions.id),
      )
      .innerJoin(occupations, eq(recommendationItems.occupationId, occupations.id))
      .innerJoin(
        studyPrograms,
        eq(recommendationItems.studyProgramId, studyPrograms.id),
      )
      .where(
        and(
          eq(recommendationItems.id, itemId),
          eq(assessmentSessions.id, sessionId),
          eq(assessmentSessions.userId, auth.userId),
        ),
      );

    if (!row) {
      throw Errors.notFound("Kartu jalur tidak ditemukan.");
    }

    const paid = await isSessionPaid(auth.userId, sessionId);
    if (!row.isUnlocked && row.rank !== 1 && !paid) {
      throw Errors.paymentRequired();
    }

    await db
      .update(recommendationItems)
      .set({ isSaved: body.is_saved })
      .where(eq(recommendationItems.id, itemId));

    // Seed Explore / Experience / Think Reality-Test rows when a PAID user saves a pathway.
    if (body.is_saved && paid) {
      const existingLogs = await db
        .select({ id: realityTestLogs.id })
        .from(realityTestLogs)
        .where(
          and(
            eq(realityTestLogs.userId, auth.userId),
            eq(realityTestLogs.itemId, itemId),
          ),
        );

      if (existingLogs.length === 0) {
        const missions = buildDefaultMissions(row.progTitle, row.occTitle);
        await db.insert(realityTestLogs).values(
          missions.map((m) => ({
            userId: auth.userId,
            itemId,
            pillar: m.pillar,
            missionKey: m.missionKey,
            status: "TODO" as const,
          })),
        );
      }
    }

    return NextResponse.json({
      item_id: itemId,
      is_saved: body.is_saved,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
