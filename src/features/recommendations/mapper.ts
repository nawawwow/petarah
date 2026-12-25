import type { AllowedChannel } from "@/features/admissions/rules/2027";
import type {
  AcademicClusters,
  BigFiveVector,
  BudgetBand,
  CrosswalkEntry,
  DegreeLevel,
  OccupationRecord,
  RiasecVector,
  StudyProgramRecord,
  WamProfile,
  WorkValuesVector,
} from "@/lib/scoring/types";

export interface OccupationRow {
  id: string;
  code: string;
  titleId: string;
  riasecVec: unknown;
  traitVec: unknown;
  valuesVec: unknown;
  wamProfile: unknown;
  ateExposure: string;
  shieldP1: boolean;
  shieldP2: boolean;
  shieldP3: boolean;
  shieldP4: boolean;
  colRiCritical: boolean;
  demandOutlookScore: string;
  localMedianPayIndex: string | null;
  skillsTags: string[];
  sourceRef: string;
  dataUpdatedAt: string;
}

export interface StudyProgramRow {
  id: string;
  code: string;
  nameId: string;
  degreeLevel: DegreeLevel;
  programFamily: string;
  academicWeights: unknown;
  isTop10PopularNational: boolean;
  typicalTuitionBand: BudgetBand;
  entryChannels: string[];
  sourceRef: string;
  dataUpdatedAt: string;
}

export interface CrosswalkRow {
  studyProgramId: string;
  occupationId: string;
  relevanceWeight: string;
}

export function mapOccupationRow(row: OccupationRow): OccupationRecord {
  return {
    id: row.id,
    code: row.code,
    titleId: row.titleId,
    riasec: row.riasecVec as RiasecVector,
    targetTraits: row.traitVec as BigFiveVector,
    workValues: row.valuesVec as WorkValuesVector,
    wamProfile: row.wamProfile as WamProfile,
    ateExposure: Number(row.ateExposure),
    shields: {
      P1: row.shieldP1,
      P2: row.shieldP2,
      P3: row.shieldP3,
      P4: row.shieldP4,
    },
    colRiCritical: row.colRiCritical,
    demandOutlookScore: Number(row.demandOutlookScore),
    localMedianPayIndex:
      row.localMedianPayIndex === null ? null : Number(row.localMedianPayIndex),
    skillsTags: row.skillsTags,
    sources: [row.sourceRef],
    dataUpdatedAt: row.dataUpdatedAt,
  };
}

export function mapStudyProgramRow(row: StudyProgramRow): StudyProgramRecord {
  const tuitionBand: Exclude<BudgetBand, "FLEXIBLE"> =
    row.typicalTuitionBand === "FLEXIBLE" ? "MID" : row.typicalTuitionBand;

  return {
    id: row.id,
    code: row.code,
    nameId: row.nameId,
    degreeLevel: row.degreeLevel,
    programFamily: row.programFamily,
    academicWeights: row.academicWeights as AcademicClusters,
    isTop10PopularNational: row.isTop10PopularNational,
    typicalTuitionBand: tuitionBand,
    entryChannels: row.entryChannels as AllowedChannel[],
    sourceRef: row.sourceRef,
    dataUpdatedAt: row.dataUpdatedAt,
  };
}

export function mapCrosswalkRow(row: CrosswalkRow): CrosswalkEntry {
  return {
    studyProgramId: row.studyProgramId,
    occupationId: row.occupationId,
    relevanceWeight: Number(row.relevanceWeight),
  };
}
