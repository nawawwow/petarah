import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildStudentProfileFromDb,
  isSessionPaid,
  runScoringCatalog,
} from "@/features/recommendations/service";
import { requireAdultSession } from "@/lib/auth/session";
import { Errors, handleApiError } from "@/lib/errors";

const simulateSchema = z.object({
  wealth_w: z.number().int().min(0).max(100),
  autonomy_w: z.number().int().min(0).max(100),
  meaning_w: z.number().int().min(0).max(100),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const auth = await requireAdultSession();
    const { sessionId } = await context.params;
    const body = simulateSchema.parse(await request.json());

    const total = body.wealth_w + body.autonomy_w + body.meaning_w;
    if (total !== 100) {
      throw Errors.badRequest(
        `Bobot Wealth + Autonomy + Meaning harus berjumlah 100 (saat ini ${total}).`,
        "WAM_SUM_INVALID",
      );
    }

    const paid = await isSessionPaid(auth.userId, sessionId);
    if (!paid) {
      throw Errors.paymentRequired();
    }

    // Non-destructive What-If preview: does NOT mutate saved session answers.
    const { profile } = await buildStudentProfileFromDb(
      auth.userId,
      sessionId,
      {
        wealthW: body.wealth_w,
        autonomyW: body.autonomy_w,
        meaningW: body.meaning_w,
      },
    );
    const simulated = await runScoringCatalog(profile);

    return NextResponse.json({
      simulation_mode: true,
      scoring_version: simulated.scoringVersion,
      wam_weights: body,
      items: simulated.items.map((item) => ({
        rank: item.rank,
        slot_type: item.slotType,
        pathway_code: item.pathwayCode,
        total_score: item.totalScore,
        breakdown: item.breakdown,
        occupation_title_id: item.occupation.titleId,
        program_name_id: item.studyProgram.nameId,
        degree_level: item.studyProgram.degreeLevel,
        portfolio_note: item.portfolioNote,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
