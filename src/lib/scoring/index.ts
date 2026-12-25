import { scoreAllCandidates } from "./mcda";
import { selectFivePathPortfolio } from "./portfolio";
import type {
  CrosswalkEntry,
  OccupationRecord,
  PortfolioResult,
  ScoringVersion,
  StudentProfile,
  StudyProgramRecord,
} from "./types";

export const ACTIVE_SCORING_VERSION: ScoringVersion = "2.0.0";

export interface ScorePathwaysOptions {
  scoringVersion: ScoringVersion;
  crosswalk?: readonly CrosswalkEntry[];
}

/**
 * Pure, deterministic, zero-LLM entrypoint for Petarah Weighted MCDA v2.0.0.
 */
export function scorePathways(
  profile: StudentProfile,
  occupations: readonly OccupationRecord[],
  studyPrograms: readonly StudyProgramRecord[],
  options: ScorePathwaysOptions = { scoringVersion: ACTIVE_SCORING_VERSION },
): PortfolioResult {
  if (options.scoringVersion !== "2.0.0") {
    throw new Error(`Unsupported scoring version: ${options.scoringVersion}`);
  }

  const sortedCandidates = scoreAllCandidates(
    profile,
    occupations,
    studyPrograms,
    options.crosswalk,
  );
  const items = selectFivePathPortfolio(sortedCandidates, profile);
  const qualityFlags = [...(profile.qualityFlags ?? [])];

  return {
    scoringVersion: options.scoringVersion,
    confidenceLevel: qualityFlags.length > 0 ? "LOW" : "HIGH",
    qualityFlags,
    items,
  };
}

export * from "./ai-resilience";
export * from "./mcda";
export * from "./portfolio";
export * from "./quality";
export * from "./types";
