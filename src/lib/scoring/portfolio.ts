import { skillOverlapRatio } from "./math";
import type {
  PortfolioItem,
  PortfolioNote,
  ScoredCandidate,
  StudentProfile,
} from "./types";

const PORTFOLIO_SIZE = 5;
const ADJACENT_MIN_SKILL_OVERLAP = 0.4;
const LONG_TAIL_MIN_SCORE = 60;
const VOCATIONAL_SWAP_MIN_SCORE = 55;

const isAppliedDegree = (c: ScoredCandidate): boolean =>
  c.studyProgram.degreeLevel === "D3" || c.studyProgram.degreeLevel === "D4";

/**
 * Selects exactly 5 pathways: 2 PRIMARY_FIT, 2 ADJACENT_PIVOT, 1 LONG_TAIL.
 * Applies the SMK / GAP_YEAR vocational D3/D4 inclusion guarantee.
 */
export function selectFivePathPortfolio(
  sortedCandidates: readonly ScoredCandidate[],
  profile: StudentProfile,
): PortfolioItem[] {
  if (sortedCandidates.length < PORTFOLIO_SIZE) {
    throw new Error(
      `Portfolio requires at least ${PORTFOLIO_SIZE} candidates (received ${sortedCandidates.length})`,
    );
  }

  const usedPathways = new Set<string>();
  const usedOccupations = new Set<string>();
  const usedPrograms = new Set<string>();

  const markUsed = (cand: ScoredCandidate) => {
    usedPathways.add(cand.pathwayCode);
    usedOccupations.add(cand.occupation.id);
    usedPrograms.add(cand.studyProgram.id);
  };

  // 1. Slots 1-2: PRIMARY_FIT (distinct occupations, prefer distinct programs)
  const primaries: ScoredCandidate[] = [];
  for (const cand of sortedCandidates) {
    if (primaries.length === 2) break;
    if (
      !usedOccupations.has(cand.occupation.id) &&
      !usedPrograms.has(cand.studyProgram.id)
    ) {
      primaries.push(cand);
      markUsed(cand);
    }
  }
  for (const cand of sortedCandidates) {
    if (primaries.length === 2) break;
    if (!usedOccupations.has(cand.occupation.id)) {
      primaries.push(cand);
      markUsed(cand);
    }
  }

  if (primaries.length < 2) {
    throw new Error("Portfolio requires at least 2 distinct occupations");
  }

  const primaryFamilies = new Set(
    primaries.map((p) => p.studyProgram.programFamily),
  );

  // 2. Slots 3-4: ADJACENT_PIVOT (>= 40% skill overlap, different program family)
  const adjacents: ScoredCandidate[] = [];
  const isAdjacentCandidate = (cand: ScoredCandidate): boolean => {
    const differentFamily = !primaryFamilies.has(
      cand.studyProgram.programFamily,
    );
    const hasOverlap = primaries.some(
      (p) =>
        skillOverlapRatio(
          p.occupation.skillsTags,
          cand.occupation.skillsTags,
        ) >= ADJACENT_MIN_SKILL_OVERLAP,
    );
    return differentFamily && hasOverlap;
  };

  // Pass 1: strict adjacent + distinct program
  for (const cand of sortedCandidates) {
    if (adjacents.length === 2) break;
    if (
      usedPathways.has(cand.pathwayCode) ||
      usedOccupations.has(cand.occupation.id) ||
      usedPrograms.has(cand.studyProgram.id)
    ) {
      continue;
    }
    if (isAdjacentCandidate(cand)) {
      adjacents.push(cand);
      markUsed(cand);
    }
  }

  // Pass 2: strict adjacent, relax distinct program
  for (const cand of sortedCandidates) {
    if (adjacents.length === 2) break;
    if (
      usedPathways.has(cand.pathwayCode) ||
      usedOccupations.has(cand.occupation.id)
    ) {
      continue;
    }
    if (isAdjacentCandidate(cand)) {
      adjacents.push(cand);
      markUsed(cand);
    }
  }

  // Pass 3: sparse fallback, prefer distinct program
  for (const cand of sortedCandidates) {
    if (adjacents.length === 2) break;
    if (
      !usedPathways.has(cand.pathwayCode) &&
      !usedOccupations.has(cand.occupation.id) &&
      !usedPrograms.has(cand.studyProgram.id)
    ) {
      adjacents.push(cand);
      markUsed(cand);
    }
  }

  // Pass 4: sparse fallback, relax distinct program
  for (const cand of sortedCandidates) {
    if (adjacents.length === 2) break;
    if (
      !usedPathways.has(cand.pathwayCode) &&
      !usedOccupations.has(cand.occupation.id)
    ) {
      adjacents.push(cand);
      markUsed(cand);
    }
  }

  // 3. Slot 5: LONG_TAIL (non-top-10 popular, S_total >= 60, prefer distinct program)
  const nonTop10Eligible = sortedCandidates.filter(
    (c) =>
      !usedPathways.has(c.pathwayCode) &&
      !usedOccupations.has(c.occupation.id) &&
      !c.studyProgram.isTop10PopularNational,
  );

  let longTail = nonTop10Eligible.find(
    (c) =>
      c.totalScore >= LONG_TAIL_MIN_SCORE &&
      !usedPrograms.has(c.studyProgram.id),
  );
  let longTailNote: PortfolioNote = null;

  if (!longTail) {
    longTail = nonTop10Eligible.find(
      (c) => c.totalScore >= LONG_TAIL_MIN_SCORE,
    );
  }

  if (!longTail && nonTop10Eligible.length > 0) {
    longTail =
      nonTop10Eligible.find((c) => !usedPrograms.has(c.studyProgram.id)) ??
      nonTop10Eligible[0];
    longTailNote = "BEST_AVAILABLE_EXPLORATION";
  }

  if (!longTail) {
    longTail =
      sortedCandidates.find(
        (c) =>
          !usedPathways.has(c.pathwayCode) &&
          !usedPrograms.has(c.studyProgram.id),
      ) ?? sortedCandidates.find((c) => !usedPathways.has(c.pathwayCode));
    longTailNote = "BEST_AVAILABLE_EXPLORATION";
  }

  if (!longTail) {
    throw new Error("Unable to select a LONG_TAIL candidate");
  }

  // 4. SMK / GAP_YEAR vocational rule: guarantee >= 1 D3/D4 option
  const needsVocationalOption =
    profile.schoolType === "SMK" || profile.pathwayStatus === "GAP_YEAR";
  const allSelected = [...primaries, ...adjacents, longTail];

  if (needsVocationalOption && !allSelected.some(isAppliedDegree)) {
    const keepCodes = new Set([
      primaries[0].pathwayCode,
      primaries[1].pathwayCode,
      adjacents[0].pathwayCode,
      longTail.pathwayCode,
    ]);
    const keepPrograms = new Set([
      primaries[0].studyProgram.id,
      primaries[1].studyProgram.id,
      adjacents[0].studyProgram.id,
      longTail.studyProgram.id,
    ]);
    const vocationalReplacement =
      sortedCandidates.find(
        (c) =>
          isAppliedDegree(c) &&
          !keepCodes.has(c.pathwayCode) &&
          !keepPrograms.has(c.studyProgram.id) &&
          c.totalScore >= VOCATIONAL_SWAP_MIN_SCORE,
      ) ??
      sortedCandidates.find(
        (c) =>
          isAppliedDegree(c) &&
          !keepCodes.has(c.pathwayCode) &&
          c.totalScore >= VOCATIONAL_SWAP_MIN_SCORE,
      );
    if (vocationalReplacement) {
      adjacents[1] = vocationalReplacement;
    }
  }

  return [
    { ...primaries[0], rank: 1, slotType: "PRIMARY_FIT", portfolioNote: null },
    { ...primaries[1], rank: 2, slotType: "PRIMARY_FIT", portfolioNote: null },
    {
      ...adjacents[0],
      rank: 3,
      slotType: "ADJACENT_PIVOT",
      portfolioNote: null,
    },
    {
      ...adjacents[1],
      rank: 4,
      slotType: "ADJACENT_PIVOT",
      portfolioNote: null,
    },
    {
      ...longTail,
      rank: 5,
      slotType: "LONG_TAIL",
      portfolioNote: longTailNote,
    },
  ];
}
