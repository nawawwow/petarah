import { eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  assessmentSessions,
  dataRightRequests,
  getDb,
  recommendationSets,
} from "@/db";
import { requireAdultSession } from "@/lib/auth/session";
import { generateTicketCode } from "@/lib/crypto";
import { handleApiError } from "@/lib/errors";

const objectionSchema = z.object({
  hide_automated_scores: z.boolean().default(false),
  reason: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAdultSession();
    const raw = await request.text();
    const body = objectionSchema.parse(raw ? JSON.parse(raw) : {});
    const db = getDb();
    const ticketCode = generateTicketCode("OBJ");

    await db.insert(dataRightRequests).values({
      userId: auth.userId,
      ticketCode,
      type: "AUTOMATED_PROFILING_OBJECTION",
      status: "OPEN",
      details: body.reason?.trim() || null,
    });

    if (body.hide_automated_scores) {
      const userSessions = await db
        .select({ id: assessmentSessions.id })
        .from(assessmentSessions)
        .where(eq(assessmentSessions.userId, auth.userId));

      if (userSessions.length > 0) {
        await db
          .update(recommendationSets)
          .set({ isHidden: true })
          .where(
            inArray(
              recommendationSets.sessionId,
              userSessions.map((s) => s.id),
            ),
          );
      }
    }

    return NextResponse.json(
      {
        ticket_code: ticketCode,
        type: "AUTOMATED_PROFILING_OBJECTION",
        status: "OPEN",
        scores_hidden: body.hide_automated_scores,
        scoring_formula_ref: "/methodology",
        message:
          "Keberatan pemrofilan otomatis sesuai UU PDP Pasal 10 telah dicatat. Tim Petarah akan meninjau tiket ini.",
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
