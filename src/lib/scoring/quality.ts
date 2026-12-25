import type { QualityFlag } from "./types";

export const TOO_FAST_MEAN_MS = 800;

/**
 * Detects straight-lining (LOW_VARIANCE) and speed anomalies (TOO_FAST)
 * on a Likert section before scoring.
 */
export function detectSectionQualityFlags(
  answers: readonly number[],
  itemDurationsMs: readonly number[],
): QualityFlag[] {
  const flags: QualityFlag[] = [];

  if (answers.length >= 2) {
    const mean = answers.reduce((sum, v) => sum + v, 0) / answers.length;
    const variance =
      answers.reduce((sum, v) => sum + (v - mean) * (v - mean), 0) /
      answers.length;
    if (Math.sqrt(variance) === 0) {
      flags.push("LOW_VARIANCE");
    }
  }

  if (itemDurationsMs.length > 0) {
    const meanDuration =
      itemDurationsMs.reduce((sum, ms) => sum + ms, 0) / itemDurationsMs.length;
    if (meanDuration < TOO_FAST_MEAN_MS) {
      flags.push("TOO_FAST");
    }
  }

  return flags;
}
