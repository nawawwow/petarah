import type {
  AllowedChannel,
  PathwayStatus,
  SchoolType,
} from "@/features/admissions/rules/2027";

export type ScoringVersion = "2.0.0";
export type DegreeLevel = "S1" | "D4" | "D3" | "CERT";
export type BudgetBand = "LOW" | "MID" | "HIGH" | "FLEXIBLE";
export type SlotType = "PRIMARY_FIT" | "ADJACENT_PIVOT" | "LONG_TAIL";
export type MarketDataStatus = "FULL" | "PARTIAL_NO_LOCAL_PAY";
export type QualityFlag = "LOW_VARIANCE" | "TOO_FAST";
export type PortfolioNote = "BEST_AVAILABLE_EXPLORATION" | null;

export type AiExposureBandCode =
  | "RISK_LOW_MODERATE"
  | "RISK_MODERATE"
  | "RISK_HIGH";

export interface RiasecVector {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface BigFiveVector {
  O: number;
  C: number;
  E: number;
  A: number;
  N: number;
}

export interface WorkValuesVector {
  achievement: number;
  independence: number;
  recognition: number;
  relationships: number;
  support: number;
  workingConditions: number;
}

export interface AcademicClusters {
  math: number;
  science: number;
  language: number;
  social: number;
  technical: number;
}

/** Raw integer weights; must sum to 100. */
export interface WamWeights {
  wealthW: number;
  autonomyW: number;
  meaningW: number;
}

export interface WamProfile {
  wealth: number;
  autonomy: number;
  meaning: number;
}

export interface HumanShields {
  P1: boolean;
  P2: boolean;
  P3: boolean;
  P4: boolean;
}

export interface StudentEligibilitySummary {
  snbtEligible: boolean;
  allowedChannels: readonly AllowedChannel[];
}

export interface StudentProfile {
  pathwayStatus: PathwayStatus;
  schoolType: SchoolType;
  budgetBand: BudgetBand;
  preferredDegreeLevels?: readonly DegreeLevel[];
  eligibility: StudentEligibilitySummary;
  riasec: RiasecVector;
  bigFive: BigFiveVector;
  workValues: WorkValuesVector;
  wamWeights: WamWeights;
  academics: AcademicClusters;
  qualityFlags?: readonly QualityFlag[];
}

export interface OccupationRecord {
  id: string;
  code: string;
  titleId: string;
  riasec: RiasecVector;
  targetTraits: BigFiveVector;
  workValues: WorkValuesVector;
  wamProfile: WamProfile;
  ateExposure: number; // [0, 1]
  shields: HumanShields;
  colRiCritical: boolean;
  demandOutlookScore: number; // [0, 100]
  localMedianPayIndex: number | null; // [0, 100] or null if unavailable
  skillsTags: readonly string[];
  sources: readonly string[];
  dataUpdatedAt: string;
}

export interface StudyProgramRecord {
  id: string;
  code: string;
  nameId: string;
  degreeLevel: DegreeLevel;
  programFamily: string;
  academicWeights: AcademicClusters; // Target cluster profile on same scale as student academics
  isTop10PopularNational: boolean;
  typicalTuitionBand: Exclude<BudgetBand, "FLEXIBLE">;
  entryChannels: readonly AllowedChannel[];
  sourceRef: string;
  dataUpdatedAt: string;
}

export interface CrosswalkEntry {
  studyProgramId: string;
  occupationId: string;
  relevanceWeight: number; // [0, 1]
}

export interface ScoreBreakdown {
  riasec: number;
  abilityTrait: number;
  valuesWam: number;
  market: number;
  aiResilience: number;
  feasibility: number;
}

export interface AiResilienceResult {
  effectiveExposure: number; // [0, 1]
  score: number; // [0, 100], rounded to 2 decimals
  bandCode: AiExposureBandCode;
  bandLabelId: string;
}

export interface ScoredCandidate {
  pathwayCode: string;
  occupation: OccupationRecord;
  studyProgram: StudyProgramRecord;
  totalScore: number;
  breakdown: ScoreBreakdown;
  marketDataStatus: MarketDataStatus;
  aiResilience: AiResilienceResult;
}

export interface PortfolioItem extends ScoredCandidate {
  rank: 1 | 2 | 3 | 4 | 5;
  slotType: SlotType;
  portfolioNote: PortfolioNote;
}

export interface PortfolioResult {
  scoringVersion: ScoringVersion;
  confidenceLevel: "HIGH" | "LOW";
  qualityFlags: readonly QualityFlag[];
  items: readonly PortfolioItem[];
}
