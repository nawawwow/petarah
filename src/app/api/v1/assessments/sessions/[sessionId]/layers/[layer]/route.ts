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
  "work_values",
  "wam",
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

    if (layer === "wam" || layer === "values_wam") {
      const wamWeights = body.answers.wamWeights as
        | { wealthW?: number; autonomyW?: number; meaningW?: number }
        | undefined;
      const wamPoints = body.answers.wamPoints as
        | { wealthPoints?: number; autonomyPoints?: number; meaningPoints?: number }
        | undefined;

      if (wamPoints) {
        const pts = [
          wamPoints.wealthPoints,
          wamPoints.autonomyPoints,
          wamPoints.meaningPoints,
        ];
        if (
          pts.some(
            (p) => typeof p !== "number" || !Number.isInteger(p) || p < 0 || p > 10,
          ) ||
          pts.reduce<number>((sum, p) => sum + (p ?? 0), 0) !== 10
        ) {
          throw Errors.badRequest(
            "Total alokasi poin W-A-M harus tepat 10 poin (bilangan bulat 0–10).",
            "WAM_SUM_INVALID",
          );
        }
      } else if (wamWeights) {
        try {
          validateWamWeights({
            wealthW: Number(wamWeights.wealthW),
            autonomyW: Number(wamWeights.autonomyW),
            meaningW: Number(wamWeights.meaningW),
          });
        } catch (err) {
          throw Errors.badRequest(
            err instanceof Error ? err.message : "Total bobot W-A-M harus 100.",
            "WAM_SUM_INVALID",
          );
        }
      } else if (layer === "wam") {
        throw Errors.badRequest(
          "Isi alokasi poin atau bobot W-A-M terlebih dahulu.",
          "WAM_SUM_INVALID",
        );
      }
    }

    const numericAnswers = Object.values(body.answers).filter(
      (v): v is number => typeof v === "number" && Number.isFinite(v),
    );

    const detectedFlags =
      layer === "work_values" ||
      layer === "wam" ||
      layer === "values_wam" ||
      layer === "academics"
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
          : layer === "work_values"
            ? { workValuesJson: layerPayload }
            : layer === "wam"
              ? { wamJson: layerPayload }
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
