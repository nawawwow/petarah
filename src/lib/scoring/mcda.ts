import { computeAiResilience } from "./ai-resilience";
import {
  clamp,
  cosineSimilarityScore,
  inverseEuclideanScore,
  round2,
} from "./math";
import type {
  AcademicClusters,
  BigFiveVector,
  BudgetBand,
  CrosswalkEntry,
  MarketDataStatus,
  OccupationRecord,
  RiasecVector,
  ScoredCandidate,
  StudentProfile,
  StudyProgramRecord,
  WamWeights,
  WorkValuesVector,
} from "./types";

export const MCDA_WEIGHTS = {
  riasec: 0.2,
  abilityTrait: 0.2,
  valuesWam: 0.15,
  market: 0.2,
  aiResilience: 0.15,
  feasibility: 0.1,
} as const;

// Tunable baseline constants (keep documented for dataset curation & fairness audit).
const COL_RI_CRITICAL_SCORE = 100;
const COL_RI_BASELINE_SCORE = 50;
const VECTOR_MAX_SCALE = 100;

const BUDGET_RANK: Readonly<Record<Exclude<BudgetBand, "FLEXIBLE">, number>> = {
  LOW: 0,
  MID: 1,
  HIGH: 2,
};

const toRiasecArray = (v: RiasecVector): readonly number[] => [
  v.R,
  v.I,
  v.A,
  v.S,
  v.E,
  v.C,
];

const toTraitArray = (v: BigFiveVector): readonly number[] => [
  v.O,
  v.C,
  v.E,
  v.A,
  v.N,
];

const toWorkValuesArray = (v: WorkValuesVector): readonly number[] => [
  v.achievement,
  v.independence,
  v.recognition,
  v.relationships,
  v.support,
  v.workingConditions,
];

const toAcademicArray = (v: AcademicClusters): readonly number[] => [
  v.math,
  v.science,
  v.language,
  v.social,
  v.technical,
];

export function validateWamWeights(weights: WamWeights): void {
  const { wealthW, autonomyW, meaningW } = weights;
  const values = [wealthW, autonomyW, meaningW];
  if (values.some((w) => !Number.isFinite(w) || w < 0 || w > 100)) {
    throw new Error("W-A-M weights must be finite numbers between 0 and 100");
  }
  const total = wealthW + autonomyW + meaningW;
  if (Math.abs(total - 100) > 1e-6) {
    throw new Error(`W-A-M weights must sum to 100 (received ${total})`);
  }
}

export function computeMarketSubScore(occupation: OccupationRecord): {
  score: number;
  status: MarketDataStatus;
} {
  const outlook = clamp(occupation.demandOutlookScore, 0, 100);
  const colScore = occupation.colRiCritical
    ? COL_RI_CRITICAL_SCORE
    : COL_RI_BASELINE_SCORE;

  // Missing-data rule (AC-04.5): renormalize without substituting 0.
  if (occupation.localMedianPayIndex === null) {
    const score = clamp((2 / 3) * outlook + (1 / 3) * colScore, 0, 100);
    return { score, status: "PARTIAL_NO_LOCAL_PAY" };
  }

  const payIndex = clamp(occupation.localMedianPayIndex, 0, 100);
  const score = clamp(
    0.5 * outlook + 0.25 * colScore + 0.25 * payIndex,
    0,
    100,
  );
  return { score, status: "FULL" };
}

function computeFeasibilitySubScore(
  profile: StudentProfile,
  program: StudyProgramRecord,
): number {
  const allowed = new Set(profile.eligibility.allowedChannels);
  const hasDirectChannel = program.entryChannels.some((ch) => allowed.has(ch));
  const hasPolicyMandiri =
    allowed.has("MANDIRI_PTN_POLICY_DEPENDENT") &&
    program.entryChannels.includes("MANDIRI_PTN");
  const channelScore = hasDirectChannel ? 100 : hasPolicyMandiri ? 60 : 25;

  let budgetScore = 100;
  if (profile.budgetBand !== "FLEXIBLE") {
    const diff =
      BUDGET_RANK[program.typicalTuitionBand] - BUDGET_RANK[profile.budgetBand];
    budgetScore = diff <= 0 ? 100 : diff === 1 ? 60 : 25;
  }

  const isVocationalSchool =
    profile.schoolType === "SMK" || profile.schoolType === "MAK";
  const isAppliedDegree =
    program.degreeLevel === "D3" || program.degreeLevel === "D4";
  const preferred = profile.preferredDegreeLevels;

  let pathwayTypeScore = 80;
  if (preferred && preferred.length > 0) {
    pathwayTypeScore = preferred.includes(program.degreeLevel) ? 100 : 60;
  } else if (isVocationalSchool && isAppliedDegree) {
    pathwayTypeScore = 100;
  }

  return clamp(
    0.4 * channelScore + 0.35 * budgetScore + 0.25 * pathwayTypeScore,
    0,
    100,
  );
}

/** Deterministic comparator using ASCII code-unit tie-break (locale-independent). */
export function compareCandidates(
  a: ScoredCandidate,
  b: ScoredCandidate,
): number {
  if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
  if (b.breakdown.aiResilience !== a.breakdown.aiResilience) {
    return b.breakdown.aiResilience - a.breakdown.aiResilience;
  }
  if (b.breakdown.market !== a.breakdown.market) {
    return b.breakdown.market - a.breakdown.market;
  }
  if (a.pathwayCode < b.pathwayCode) return -1;
  if (a.pathwayCode > b.pathwayCode) return 1;
  return 0;
}

export function scoreCandidate(
  profile: StudentProfile,
  occupation: OccupationRecord,
  studyProgram: StudyProgramRecord,
): ScoredCandidate {
  validateWamWeights(profile.wamWeights);

  const riasec = cosineSimilarityScore(
    toRiasecArray(profile.riasec),
    toRiasecArray(occupation.riasec),
  );

  const traitFit = inverseEuclideanScore(
    toTraitArray(profile.bigFive),
    toTraitArray(occupation.targetTraits),
    VECTOR_MAX_SCALE,
  );
  const academicFit = inverseEuclideanScore(
    toAcademicArray(profile.academics),
    toAcademicArray(studyProgram.academicWeights),
    VECTOR_MAX_SCALE,
  );
  const abilityTrait = 0.6 * traitFit + 0.4 * academicFit;

  const workValuesFit = inverseEuclideanScore(
    toWorkValuesArray(profile.workValues),
    toWorkValuesArray(occupation.workValues),
    VECTOR_MAX_SCALE,
  );
  const wW = profile.wamWeights.wealthW / 100;
  const wA = profile.wamWeights.autonomyW / 100;
  const wM = profile.wamWeights.meaningW / 100;
  const wamFit = clamp(
    wW * occupation.wamProfile.wealth +
      wA * occupation.wamProfile.autonomy +
      wM * occupation.wamProfile.meaning,
    0,
    100,
  );
  const valuesWam = 0.5 * workValuesFit + 0.5 * wamFit;

  const marketResult = computeMarketSubScore(occupation);
  const aiResilience = computeAiResilience(
    occupation.ateExposure,
    occupation.shields,
  );
  const feasibility = computeFeasibilitySubScore(profile, studyProgram);

  const totalRaw =
    MCDA_WEIGHTS.riasec * riasec +
    MCDA_WEIGHTS.abilityTrait * abilityTrait +
    MCDA_WEIGHTS.valuesWam * valuesWam +
    MCDA_WEIGHTS.market * marketResult.score +
    MCDA_WEIGHTS.aiResilience * aiResilience.score +
    MCDA_WEIGHTS.feasibility * feasibility;

  return {
    pathwayCode: `${occupation.code}::${studyProgram.code}`,
    occupation,
    studyProgram,
    totalScore: round2(totalRaw),
    breakdown: {
      riasec: round2(riasec),
      abilityTrait: round2(abilityTrait),
      valuesWam: round2(valuesWam),
      market: round2(marketResult.score),
      aiResilience: aiResilience.score,
      feasibility: round2(feasibility),
    },
    marketDataStatus: marketResult.status,
    aiResilience,
  };
}

export function scoreAllCandidates(
  profile: StudentProfile,
  occupations: readonly OccupationRecord[],
  studyPrograms: readonly StudyProgramRecord[],
  crosswalk?: readonly CrosswalkEntry[],
): ScoredCandidate[] {
  const occupationMap = new Map(occupations.map((o) => [o.id, o]));
  const programMap = new Map(studyPrograms.map((p) => [p.id, p]));
  const candidates: ScoredCandidate[] = [];

  if (crosswalk && crosswalk.length > 0) {
    for (const edge of crosswalk) {
      const occ = occupationMap.get(edge.occupationId);
      const prog = programMap.get(edge.studyProgramId);
      if (occ && prog) {
        candidates.push(scoreCandidate(profile, occ, prog));
      }
    }
  } else {
    for (const occ of occupations) {
      for (const prog of studyPrograms) {
        candidates.push(scoreCandidate(profile, occ, prog));
      }
    }
  }

  return candidates.sort(compareCandidates);
}
