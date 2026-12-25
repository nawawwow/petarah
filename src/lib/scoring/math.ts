export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/** Deterministic 2-decimal rounding per scoring-engine.md. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Cosine similarity mapped to [0, 100].
 * Returns 0 when either vector has zero magnitude.
 */
export function cosineSimilarityScore(
  a: readonly number[],
  b: readonly number[],
): number {
  if (a.length !== b.length || a.length === 0) {
    throw new Error("cosineSimilarityScore requires equal non-empty vectors");
  }

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  if (magA === 0 || magB === 0) return 0;
  const cosSim = dot / (Math.sqrt(magA) * Math.sqrt(magB));
  return clamp(cosSim * 100, 0, 100);
}

/**
 * Inverse normalized Euclidean distance mapped to [0, 100].
 * Both vectors are expected on [0, maxScale] (e.g., 100 or 5).
 */
export function inverseEuclideanScore(
  a: readonly number[],
  b: readonly number[],
  maxScale: number,
): number {
  if (a.length !== b.length || a.length === 0) {
    throw new Error("inverseEuclideanScore requires equal non-empty vectors");
  }
  if (maxScale <= 0) {
    throw new Error("maxScale must be positive");
  }

  let sumSq = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sumSq += diff * diff;
  }

  const maxDist = Math.sqrt(a.length) * maxScale;
  return clamp((1 - Math.sqrt(sumSq) / maxDist) * 100, 0, 100);
}

/**
 * Jaccard-like skill overlap ratio against the reference pathway's core skills.
 * Used for ADJACENT_PIVOT (>= 0.40 overlap).
 */
export function skillOverlapRatio(
  referenceSkills: readonly string[],
  candidateSkills: readonly string[],
): number {
  if (referenceSkills.length === 0 || candidateSkills.length === 0) return 0;

  const refSet = new Set(referenceSkills.map((s) => s.trim().toLowerCase()));
  const candSet = new Set(candidateSkills.map((s) => s.trim().toLowerCase()));

  let intersection = 0;
  for (const tag of refSet) {
    if (candSet.has(tag)) intersection++;
  }

  return intersection / refSet.size;
}
