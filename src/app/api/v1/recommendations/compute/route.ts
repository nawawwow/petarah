import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildStudentProfileFromDb,
  fetchFormattedPortfolio,
  persistRecommendationSet,
  runScoringCatalog,
} from "@/features/recommendations/service";
import { requireAdultSession } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";

const computeSchema = z.object({
  assessment_session_id: z.string().uuid(),
  scoring_version: z.literal("2.0.0"),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAdultSession();
    const body = computeSchema.parse(await request.json());

    const { profile } = await buildStudentProfileFromDb(
      auth.userId,
      body.assessment_session_id,
    );
    const result = await runScoringCatalog(profile);
    await persistRecommendationSet(
      auth.userId,
      body.assessment_session_id,
      result,
    );

    const payload = await fetchFormattedPortfolio(
      auth.userId,
      body.assessment_session_id,
    );
    return NextResponse.json(payload);
  } catch (error) {
    return handleApiError(error);
  }
}
