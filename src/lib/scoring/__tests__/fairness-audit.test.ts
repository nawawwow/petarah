import { describe, expect, it } from "vitest";
import { computeEligibility2027, type SchoolType } from "@/features/admissions/rules/2027";
import {
  scorePathways,
  type BudgetBand,
  type CrosswalkEntry,
  type OccupationRecord,
  type StudentProfile,
  type StudyProgramRecord,
} from "../index";

const occupations: OccupationRecord[] = [
  {
    id: "fa-o1",
    code: "FA-O1",
    titleId: "Spesialis Keamanan Siber",
    riasec: { R: 60, I: 90, A: 35, S: 45, E: 40, C: 75 },
    targetTraits: { O: 80, C: 85, E: 50, A: 60, N: 35 },
    workValues: { achievement: 85, independence: 75, recognition: 55, relationships: 55, support: 65, workingConditions: 80 },
    wamProfile: { wealth: 85, autonomy: 75, meaning: 70 },
    ateExposure: 0.55,
    shields: { P1: false, P2: true, P3: false, P4: true },
    colRiCritical: true,
    demandOutlookScore: 88,
    localMedianPayIndex: 78,
    skillsTags: ["security", "networking", "risk", "audit", "linux"],
    sources: ["O*NET CC BY 4.0", "COL RI"],
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-o2",
    code: "FA-O2",
    titleId: "Perawat Komunitas",
    riasec: { R: 50, I: 70, A: 30, S: 95, E: 40, C: 65 },
    targetTraits: { O: 65, C: 85, E: 70, A: 90, N: 30 },
    workValues: { achievement: 80, independence: 55, recognition: 60, relationships: 95, support: 85, workingConditions: 70 },
    wamProfile: { wealth: 65, autonomy: 55, meaning: 95 },
    ateExposure: 0.35,
    shields: { P1: true, P2: true, P3: true, P4: true },
    colRiCritical: true,
    demandOutlookScore: 84,
    localMedianPayIndex: null,
    skillsTags: ["clinical-care", "triage", "counseling", "documentation"],
    sources: ["O*NET CC BY 4.0", "ESCO CC BY 4.0"],
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-o3",
    code: "FA-O3",
    titleId: "Auditor Risiko & Kepatuhan",
    riasec: { R: 30, I: 75, A: 25, S: 55, E: 60, C: 90 },
    targetTraits: { O: 65, C: 92, E: 55, A: 65, N: 30 },
    workValues: { achievement: 85, independence: 65, recognition: 70, relationships: 60, support: 70, workingConditions: 80 },
    wamProfile: { wealth: 82, autonomy: 65, meaning: 68 },
    ateExposure: 0.65,
    shields: { P1: true, P2: true, P3: false, P4: true },
    colRiCritical: true,
    demandOutlookScore: 76,
    localMedianPayIndex: 74,
    skillsTags: ["risk", "audit", "compliance", "reporting", "security"],
    sources: ["O*NET CC BY 4.0", "COL RI"],
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-o4",
    code: "FA-O4",
    titleId: "Teknisi Otomasi Energi",
    riasec: { R: 90, I: 75, A: 25, S: 40, E: 40, C: 65 },
    targetTraits: { O: 70, C: 82, E: 45, A: 60, N: 35 },
    workValues: { achievement: 80, independence: 65, recognition: 50, relationships: 55, support: 70, workingConditions: 75 },
    wamProfile: { wealth: 74, autonomy: 62, meaning: 78 },
    ateExposure: 0.3,
    shields: { P1: false, P2: true, P3: true, P4: true },
    colRiCritical: true,
    demandOutlookScore: 86,
    localMedianPayIndex: 70,
    skillsTags: ["automation", "networking", "linux", "hardware", "safety"],
    sources: ["ESCO CC BY 4.0", "COL RI"],
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-o5",
    code: "FA-O5",
    titleId: "Perancang Produk Digital",
    riasec: { R: 35, I: 70, A: 90, S: 65, E: 65, C: 50 },
    targetTraits: { O: 90, C: 75, E: 65, A: 72, N: 40 },
    workValues: { achievement: 80, independence: 85, recognition: 70, relationships: 75, support: 65, workingConditions: 82 },
    wamProfile: { wealth: 78, autonomy: 85, meaning: 72 },
    ateExposure: 0.58,
    shields: { P1: true, P2: false, P3: false, P4: false },
    colRiCritical: false,
    demandOutlookScore: 74,
    localMedianPayIndex: 72,
    skillsTags: ["research", "prototyping", "risk", "counseling", "accessibility"],
    sources: ["O*NET CC BY 4.0"],
    dataUpdatedAt: "2026-12-25",
  },
];

const studyPrograms: StudyProgramRecord[] = [
  {
    id: "fa-p1",
    code: "FA-P1",
    nameId: "Teknik Informatika",
    degreeLevel: "S1",
    programFamily: "computing",
    academicWeights: { math: 85, science: 80, language: 60, social: 55, technical: 90 },
    isTop10PopularNational: true,
    typicalTuitionBand: "MID",
    entryChannels: ["UTBK_SNBT", "MANDIRI_PTN", "PTS"],
    sourceRef: "data.kemdiktisaintek.go.id",
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-p2",
    code: "FA-P2",
    nameId: "Ilmu Keperawatan",
    degreeLevel: "S1",
    programFamily: "health",
    academicWeights: { math: 65, science: 85, language: 75, social: 85, technical: 70 },
    isTop10PopularNational: true,
    typicalTuitionBand: "MID",
    entryChannels: ["UTBK_SNBT", "MANDIRI_PTN", "PTS"],
    sourceRef: "data.kemdiktisaintek.go.id",
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-p3",
    code: "FA-P3",
    nameId: "Akuntansi & Tata Kelola Risiko",
    degreeLevel: "S1",
    programFamily: "finance",
    academicWeights: { math: 80, science: 55, language: 75, social: 75, technical: 65 },
    isTop10PopularNational: false,
    typicalTuitionBand: "LOW",
    entryChannels: ["UTBK_SNBT", "MANDIRI_PTN", "PTS"],
    sourceRef: "data.kemdiktisaintek.go.id",
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-p4",
    code: "FA-P4",
    nameId: "D4 Teknologi Rekayasa Energi Terbarukan",
    degreeLevel: "D4",
    programFamily: "applied-engineering",
    academicWeights: { math: 78, science: 82, language: 55, social: 50, technical: 92 },
    isTop10PopularNational: false,
    typicalTuitionBand: "LOW",
    entryChannels: ["UTBK_SNBT", "VOCATIONAL_D3_D4", "MANDIRI_PTN", "PTS"],
    sourceRef: "data.kemdiktisaintek.go.id",
    dataUpdatedAt: "2026-12-25",
  },
  {
    id: "fa-p5",
    code: "FA-P5",
    nameId: "Desain Komunikasi Visual",
    degreeLevel: "S1",
    programFamily: "design",
    academicWeights: { math: 50, science: 45, language: 78, social: 72, technical: 75 },
    isTop10PopularNational: false,
    typicalTuitionBand: "MID",
    entryChannels: ["UTBK_SNBT", "MANDIRI_PTN", "PTS"],
    sourceRef: "data.kemdiktisaintek.go.id",
    dataUpdatedAt: "2026-12-25",
  },
];

const crosswalk: CrosswalkEntry[] = [
  { occupationId: "fa-o1", studyProgramId: "fa-p1", relevanceWeight: 1 },
  { occupationId: "fa-o2", studyProgramId: "fa-p2", relevanceWeight: 1 },
  { occupationId: "fa-o3", studyProgramId: "fa-p3", relevanceWeight: 1 },
  { occupationId: "fa-o4", studyProgramId: "fa-p4", relevanceWeight: 1 },
  { occupationId: "fa-o5", studyProgramId: "fa-p5", relevanceWeight: 1 },
];

const buildProfile = (schoolType: SchoolType, budgetBand: BudgetBand): StudentProfile => ({
  pathwayStatus: "GAP_YEAR",
  schoolType,
  budgetBand,
  eligibility: computeEligibility2027({
    pathwayStatus: "GAP_YEAR",
    schoolType,
    graduationYear: 2026,
    passedSnbpPreviously: false,
    ageOnJuly1: 19,
  }),
  riasec: { R: 62, I: 85, A: 48, S: 58, E: 50, C: 72 },
  bigFive: { O: 78, C: 84, E: 56, A: 68, N: 34 },
  workValues: { achievement: 82, independence: 74, recognition: 60, relationships: 66, support: 72, workingConditions: 78 },
  wamWeights: { wealthW: 35, autonomyW: 35, meaningW: 30 },
  academics: { math: 80, science: 78, language: 68, social: 66, technical: 82 },
});

describe("fairness and bias audit gate", () => {
  it("keeps max score parity gap <= 10 pp across school types and budget bands", () => {
    const schoolTypes: readonly SchoolType[] = ["SMA", "MA", "SMK", "MAK", "PAKET_C"];
    const budgets: readonly BudgetBand[] = ["LOW", "MID", "HIGH"];
    const topScores: number[] = [];

    for (const schoolType of schoolTypes) {
      for (const budgetBand of budgets) {
        const result = scorePathways(
          buildProfile(schoolType, budgetBand),
          occupations,
          studyPrograms,
          { scoringVersion: "2.0.0", crosswalk },
        );
        topScores.push(result.items[0].totalScore);
        // Every GAP_YEAR / SMK profile includes at least one D3/D4 applied option
        expect(
          result.items.some(
            (item) =>
              item.studyProgram.degreeLevel === "D3" ||
              item.studyProgram.degreeLevel === "D4",
          ),
        ).toBe(true);
      }
    }

    const gap = Math.max(...topScores) - Math.min(...topScores);
    expect(gap).toBeLessThanOrEqual(10);
  });

  it("maintains strict 0.00 reproducibility delta and non-top-10 LONG_TAIL slot", () => {
    const profile = buildProfile("SMK", "MID");
    const first = scorePathways(profile, occupations, studyPrograms, {
      scoringVersion: "2.0.0",
      crosswalk,
    });
    const second = scorePathways(profile, occupations, studyPrograms, {
      scoringVersion: "2.0.0",
      crosswalk,
    });

    for (let i = 0; i < 5; i++) {
      expect(Math.abs(first.items[i].totalScore - second.items[i].totalScore)).toBe(0);
    }
    expect(first.items[4].slotType).toBe("LONG_TAIL");
    expect(first.items[4].studyProgram.isTop10PopularNational).toBe(false);
  });

  it("keeps Rank #1 Top-10 concentration <= 30% across diverse synthetic profiles", () => {
    const archetypes: readonly Partial<StudentProfile>[] = [
      {
        riasec: { R: 95, I: 70, A: 20, S: 35, E: 40, C: 65 },
        academics: { math: 80, science: 85, language: 50, social: 45, technical: 95 },
      },
      {
        riasec: { R: 25, I: 75, A: 25, S: 55, E: 65, C: 95 },
        academics: { math: 82, science: 52, language: 75, social: 78, technical: 62 },
        bigFive: { O: 62, C: 94, E: 55, A: 68, N: 28 },
      },
      {
        riasec: { R: 30, I: 65, A: 95, S: 65, E: 65, C: 45 },
        academics: { math: 48, science: 45, language: 82, social: 75, technical: 74 },
        bigFive: { O: 94, C: 72, E: 68, A: 72, N: 38 },
        wamWeights: { wealthW: 25, autonomyW: 45, meaningW: 30 },
      },
      {
        riasec: { R: 60, I: 90, A: 35, S: 45, E: 40, C: 75 },
        academics: { math: 88, science: 82, language: 58, social: 52, technical: 92 },
      },
      {
        riasec: { R: 50, I: 70, A: 30, S: 95, E: 40, C: 65 },
        academics: { math: 62, science: 86, language: 76, social: 88, technical: 68 },
        bigFive: { O: 64, C: 86, E: 72, A: 92, N: 28 },
        workValues: { achievement: 78, independence: 55, recognition: 58, relationships: 95, support: 88, workingConditions: 70 },
        wamWeights: { wealthW: 20, autonomyW: 25, meaningW: 55 },
      },
      {
        riasec: { R: 88, I: 78, A: 28, S: 42, E: 42, C: 68 },
        academics: { math: 78, science: 84, language: 52, social: 48, technical: 92 },
      },
      {
        riasec: { R: 32, I: 78, A: 22, S: 58, E: 62, C: 92 },
        academics: { math: 80, science: 54, language: 74, social: 76, technical: 64 },
        bigFive: { O: 64, C: 92, E: 56, A: 66, N: 30 },
      },
      {
        riasec: { R: 34, I: 68, A: 92, S: 62, E: 62, C: 48 },
        academics: { math: 50, science: 46, language: 80, social: 74, technical: 76 },
        bigFive: { O: 92, C: 74, E: 66, A: 74, N: 38 },
        wamWeights: { wealthW: 25, autonomyW: 45, meaningW: 30 },
      },
      {
        riasec: { R: 85, I: 72, A: 25, S: 38, E: 45, C: 70 },
        academics: { math: 76, science: 82, language: 55, social: 50, technical: 90 },
      },
      {
        riasec: { R: 30, I: 80, A: 20, S: 50, E: 60, C: 90 },
        academics: { math: 82, science: 56, language: 74, social: 76, technical: 62 },
        bigFive: { O: 65, C: 90, E: 54, A: 65, N: 30 },
      },
    ];

    let top10Rank1Count = 0;
    for (const override of archetypes) {
      const profile: StudentProfile = { ...buildProfile("SMA", "MID"), ...override };
      const result = scorePathways(profile, occupations, studyPrograms, {
        scoringVersion: "2.0.0",
        crosswalk,
      });
      if (result.items[0].studyProgram.isTop10PopularNational) {
        top10Rank1Count++;
      }
    }

    expect(top10Rank1Count / archetypes.length).toBeLessThanOrEqual(0.3);
  });
});
