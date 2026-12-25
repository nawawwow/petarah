import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assessmentSessions, getDb } from "@/db";
import { requireAdultSession } from "@/lib/auth/session";
import { Errors, handleApiError } from "@/lib/errors";
import { detectSectionQualityFlags, validateWamWeights } from "@/lib/scoring";

const layerParamSchema = z.enum([
  "riasec",
  "bigfive",
  "values_wam",
  "adaptability",
  "academics",
]);

const patchLayerSchema = z.object({
  answers: z.record(z.string(), z.unknown()),
  item_durations_ms: z.array(z.number().int().min(0)).default([]),
  acknowledge_low_confidence: z.boolean().default(false),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ sessionId: string; layer: string }> },
) {
  try {
    const auth = await requireAdultSession();
    const { sessionId, layer: rawLayer } = await context.params;
    const layer = layerParamSchema.parse(rawLayer);
    const body = patchLayerSchema.parse(await request.json());
    const db = getDb();

    const [session] = await db
      .select()
      .from(assessmentSessions)
      .where(
        and(
          eq(assessmentSessions.id, sessionId),
          eq(assessmentSessions.userId, auth.userId),
        ),
      );

    if (!session) {
      throw Errors.notFound("Sesi asesmen tidak ditemukan.");
    }

    if (layer === "values_wam") {
      const wam = body.answers.wamWeights as
        | { wealthW?: number; autonomyW?: number; meaningW?: number }
        | undefined;
      if (wam) {
        try {
          validateWamWeights({
            wealthW: Number(wam.wealthW),
            autonomyW: Number(wam.autonomyW),
            meaningW: Number(wam.meaningW),
          });
        } catch (err) {
          throw Errors.badRequest(
            err instanceof Error ? err.message : "Total bobot W-A-M harus 100.",
            "WAM_SUM_INVALID",
          );
        }
      }
    }

    const numericAnswers = Object.values(body.answers).filter(
      (v): v is number => typeof v === "number" && Number.isFinite(v),
    );

    const detectedFlags =
      layer === "values_wam" || layer === "academics"
        ? []
        : detectSectionQualityFlags(numericAnswers, body.item_durations_ms);

    const mergedFlags = Array.from(
      new Set([...session.qualityFlags, ...detectedFlags]),
    );

    const layerPayload = {
      answers: body.answers,
      item_durations_ms: body.item_durations_ms,
      quality_flags: detectedFlags,
      acknowledge_low_confidence: body.acknowledge_low_confidence,
      updated_at: new Date().toISOString(),
    };

    const columnUpdate =
      layer === "riasec"
        ? { riasecJson: layerPayload }
        : layer === "bigfive"
          ? { bigfiveJson: layerPayload }
          : layer === "values_wam"
            ? { valuesWamJson: layerPayload }
            : layer === "adaptability"
              ? { adaptabilityJson: layerPayload }
              : { academicsJson: layerPayload };

    await db
      .update(assessmentSessions)
      .set({
        ...columnUpdate,
        qualityFlags: mergedFlags,
        updatedAt: new Date(),
      })
      .where(eq(assessmentSessions.id, session.id));

    return NextResponse.json({
      session_id: session.id,
      layer,
      saved: true,
      detected_flags: detectedFlags,
      quality_flags: mergedFlags,
      needs_confirmation:
        detectedFlags.length > 0 && !body.acknowledge_low_confidence,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
