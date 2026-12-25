import { clamp } from "@/lib/scoring/math";
import type {
  AcademicClusters,
  BigFiveVector,
  RiasecVector,
  WamWeights,
  WorkValuesVector,
} from "@/lib/scoring/types";
import { BIG_FIVE_ITEMS, RIASEC_ITEMS, READINESS_ITEMS } from "./items";

/** Convert Likert 1..5 average to normalized [0, 100]. */
function likertTo100(value: number): number {
  return clamp(((value - 1) / 4) * 100, 0, 100);
}

function aggregateByDimension<TDimension extends string>(
  items: readonly { id: string; dimension: TDimension; reverse?: boolean }[],
  answers: Record<string, number>,
  dimensions: readonly TDimension[],
): Record<TDimension, number> {
  const sums = new Map<TDimension, number>();
  const counts = new Map<TDimension, number>();

  for (const item of items) {
    const raw = answers[item.id];
    if (typeof raw !== "number" || !Number.isFinite(raw)) continue;
    const clampedRaw = clamp(raw, 1, 5);
    const oriented = item.reverse ? 6 - clampedRaw : clampedRaw;
    sums.set(item.dimension, (sums.get(item.dimension) ?? 0) + oriented);
    counts.set(item.dimension, (counts.get(item.dimension) ?? 0) + 1);
  }

  const out = {} as Record<TDimension, number>;
  for (const dim of dimensions) {
    const count = counts.get(dim) ?? 0;
    const mean = count > 0 ? (sums.get(dim) ?? 0) / count : 3; // neutral fallback
    out[dim] = Math.round(likertTo100(mean) * 100) / 100;
  }
  return out;
}

export function aggregateRiasec(answers: Record<string, number>): RiasecVector {
  return aggregateByDimension(RIASEC_ITEMS, answers, [
    "R",
    "I",
    "A",
    "S",
    "E",
    "C",
  ]);
}

export function aggregateBigFive(answers: Record<string, number>): BigFiveVector {
  return aggregateByDimension(BIG_FIVE_ITEMS, answers, [
    "O",
    "C",
    "E",
    "A",
    "N",
  ]);
}

export interface WamPoints {
  wealthPoints: number;
  autonomyPoints: number;
  meaningPoints: number;
}

export function wamPointsToWeights(points: WamPoints): WamWeights {
  const values = [
    points.wealthPoints,
    points.autonomyPoints,
    points.meaningPoints,
  ];
  if (values.some((p) => !Number.isInteger(p) || p < 0 || p > 10)) {
    throw new Error("W-A-M points must be integers between 0 and 10");
  }
  const total = points.wealthPoints + points.autonomyPoints + points.meaningPoints;
  if (total !== 10) {
    throw new Error(`W-A-M points must sum to 10 (received ${total})`);
  }
  return {
    wealthW: points.wealthPoints * 10,
    autonomyW: points.autonomyPoints * 10,
    meaningW: points.meaningPoints * 10,
  };
}

export function aggregateWorkValuesAndWam(payload: {
  workValues?: Record<string, number>;
  wamWeights?: WamWeights;
  wamPoints?: WamPoints;
}): {
  workValues: WorkValuesVector;
  wamWeights: WamWeights;
} {
  const rawValues = payload.workValues ?? {};
  const toVal = (k: keyof WorkValuesVector): number => {
    const raw = rawValues[k];
    if (typeof raw !== "number" || !Number.isFinite(raw)) return 50;
    return raw <= 5 ? likertTo100(clamp(raw, 1, 5)) : clamp(raw, 0, 100);
  };

  const resolvedWeights = payload.wamPoints
    ? wamPointsToWeights(payload.wamPoints)
    : (payload.wamWeights ?? {
        wealthW: 34,
        autonomyW: 33,
        meaningW: 33,
      });

  return {
    workValues: {
      achievement: toVal("achievement"),
      independence: toVal("independence"),
      recognition: toVal("recognition"),
      relationships: toVal("relationships"),
      support: toVal("support"),
      workingConditions: toVal("workingConditions"),
    },
    wamWeights: resolvedWeights,
  };
}

export function aggregateAcademics(
  answers: Record<string, number>,
): AcademicClusters {
  const toCluster = (k: keyof AcademicClusters): number => {
    const raw = answers[k];
    if (typeof raw !== "number" || !Number.isFinite(raw)) return 60;
    return raw <= 5 ? likertTo100(clamp(raw, 1, 5)) : clamp(raw, 0, 100);
  };
  return {
    math: toCluster("math"),
    science: toCluster("science"),
    language: toCluster("language"),
    social: toCluster("social"),
    technical: toCluster("technical"),
  };
}

export function computeReadinessSummary(answers: Record<string, number>): {
  overallScore: number;
  levelId: "SIAP_MENGEKSPLORASI" | "BUTUH_UJI_REALITAS" | "MULAI_PELAN";
  headlineId: string;
} {
  const dims = aggregateByDimension(READINESS_ITEMS, answers, [
    "direction",
    "information",
    "planning",
    "confidence",
  ]);
  const overall =
    Math.round(
      ((dims.direction + dims.information + dims.planning + dims.confidence) /
        4) *
        100,
    ) / 100;

  if (overall >= 70) {
    return {
      overallScore: overall,
      levelId: "SIAP_MENGEKSPLORASI",
      headlineId: "Kesiapan eksplorasi tinggi — lanjutkan dengan uji realitas nyata.",
    };
  }
  if (overall >= 45) {
    return {
      overallScore: overall,
      levelId: "BUTUH_UJI_REALITAS",
      headlineId:
        "Arah mulai terlihat — kumpulkan cerita praktisi sebelum mengunci pilihan.",
    };
  }
  return {
    overallScore: overall,
    levelId: "MULAI_PELAN",
    headlineId:
      "Wajar masih ragu — mulai dari 1 langkah kecil Explore tanpa tekanan.",
  };
}
