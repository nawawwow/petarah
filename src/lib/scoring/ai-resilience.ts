import { clamp, round2 } from "./math";
import type {
  AiExposureBandCode,
  AiResilienceResult,
  HumanShields,
} from "./types";

export const HUMAN_SHIELD_REDUCTIONS: Readonly<
  Record<keyof HumanShields, number>
> = {
  P1: 0.25, // Interpersonal context
  P2: 0.3, // Regulatory / fiduciary accountability
  P3: 0.4, // Physical presence
  P4: 0.2, // Exception & crisis handling
};

const BAND_LABELS_ID: Readonly<Record<AiExposureBandCode, string>> = {
  RISK_LOW_MODERATE: "Risiko Otomasi Rendah–Moderat",
  RISK_MODERATE: "Risiko Moderat — Butuh Literasi & Audit AI",
  RISK_HIGH: "Eksposur Tinggi — Fokus Pengarahan AI & Pembeda Manusia",
};

/**
 * Computes multiplicative P1-P4 AI resilience score and non-absolute risk band.
 * Example: ATE = 0.60 with P2 & P4 active -> effectiveExposure = 0.336, score = 66.40.
 */
export function computeAiResilience(
  ateExposure: number,
  shields: HumanShields,
): AiResilienceResult {
  const baseAte = clamp(ateExposure, 0, 1);
  let multiplier = 1;

  (Object.keys(HUMAN_SHIELD_REDUCTIONS) as Array<keyof HumanShields>).forEach(
    (code) => {
      if (shields[code]) {
        multiplier *= 1 - HUMAN_SHIELD_REDUCTIONS[code];
      }
    },
  );

  const effectiveExposure = clamp(baseAte * multiplier, 0, 1);
  const score = round2(clamp(100 * (1 - effectiveExposure), 0, 100));

  let bandCode: AiExposureBandCode;
  if (effectiveExposure < 0.35) {
    bandCode = "RISK_LOW_MODERATE";
  } else if (effectiveExposure <= 0.5) {
    bandCode = "RISK_MODERATE";
  } else {
    bandCode = "RISK_HIGH";
  }

  return {
    effectiveExposure: Math.round(effectiveExposure * 10000) / 10000,
    score,
    bandCode,
    bandLabelId: BAND_LABELS_ID[bandCode],
  };
}
