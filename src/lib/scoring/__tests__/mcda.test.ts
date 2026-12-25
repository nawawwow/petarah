import { describe, expect, it } from "vitest";
import {
  computeAiResilience,
  computeMarketSubScore,
  detectSectionQualityFlags,
  scorePathways,
  validateWamWeights,
  type OccupationRecord,
  type StudentProfile,
  type StudyProgramRecord,
} from "../index";

const baseProfile: StudentProfile = {
  pathwayStatus: "GAP_YEAR",
  schoolType: "SMA",
  budgetBand: "MID",
  eligibility: {
    snbtEligible: true,
    allowedChannels: ["UTBK_SNBT", "MANDIRI_PTN", "PTS", "VOCATIONAL_D3_D4"],
  },
  riasec: { R: 60, I: 90, A: 40, S: 50, E: 45, C: 70 },
  bigFive: { O: 80, C: 85, E: 50, A: 65, N: 35 },
  workValues: {
    achievement: 85,
    independence: 75,
    recognition: 55,
    relationships: 60,
    support: 70,
    workingConditions: 80,
  },
  wamWeights: { wealthW: 40, autonomyW: 30, meaningW: 30 },
  academics: { math: 85, science: 80, language: 65, social: 60, technical: 85 },
};

const makeOcc = (overrides: Partial<OccupationRecord>): OccupationRecord => ({
  id: "occ-1",
  code: "OCC-01",
  titleId: "Spesialis Keamanan Informasi",
  riasec: { R: 55, I: 90, A: 35, S: 45, E: 45, C: 75 },
  targetTraits: { O: 80, C: 85, E: 50, A: 60, N: 35 },
  workValues: {
    achievement: 85,
    independence: 75,
    recognition: 55,
    relationships: 55,
    support: 65,
    workingConditions: 80,
  },
  wamProfile: { wealth: 85, autonomy: 75, meaning: 70 },
  ateExposure: 0.6,
  shields: { P1: false, P2: true, P3: false, P4: true },
  colRiCritical: true,
  demandOutlookScore: 85,
  localMedianPayIndex: 75,
  skillsTags: ["security", "networking", "risk-analysis", "linux", "audit"],
  sources: ["O*NET CC BY 4.0", "COL RI"],
  dataUpdatedAt: "2026-12-23",
  ...overrides,
});

const makeProg = (
  overrides: Partial<StudyProgramRecord>,
): StudyProgramRecord => ({
  id: "prog-1",
  code: "PROG-01",
  nameId: "Teknik Informatika",
  degreeLevel: "S1",
  programFamily: "computing",
  academicWeights: {
    math: 85,
    science: 80,
    language: 60,
    social: 55,
    technical: 90,
  },
  isTop10PopularNational: true,
  typicalTuitionBand: "MID",
  entryChannels: ["UTBK_SNBT", "MANDIRI_PTN", "PTS"],
  sourceRef: "data.kemdiktisaintek.go.id",
  dataUpdatedAt: "2026-12-23",
  ...overrides,
});

describe("computeAiResilience", () => {
  it("matches scoring-engine.md worked example (ATE 0.60, P2+P4 -> 66.40)", () => {
    const res = computeAiResilience(0.6, {
      P1: false,
      P2: true,
      P3: false,
      P4: true,
    });
    expect(res.effectiveExposure).toBe(0.336);
    expect(res.score).toBe(66.4);
    expect(res.bandCode).toBe("RISK_LOW_MODERATE");
  });

  it("keeps non-zero exposure floor (0.252 * ATE) even when all 4 shields are active", () => {
    const res = computeAiResilience(0.5, {
      P1: true,
      P2: true,
      P3: true,
      P4: true,
    });
    expect(res.effectiveExposure).toBeCloseTo(0.126, 4);
    expect(res.score).toBeLessThan(100);
  });
});

describe("computeMarketSubScore & W-A-M validation", () => {
  it("AC-04.5: renormalizes instead of treating null local pay as 0", () => {
    const occ = makeOcc({
      demandOutlookScore: 90,
      colRiCritical: true,
      localMedianPayIndex: null,
    });
    const res = computeMarketSubScore(occ);
    expect(res.status).toBe("PARTIAL_NO_LOCAL_PAY");
    expect(res.score).toBeCloseTo((2 / 3) * 90 + (1 / 3) * 100, 3);
  });

  it("AC-03.4: rejects W-A-M weights that do not sum to 100", () => {
    expect(() =>
      validateWamWeights({ wealthW: 50, autonomyW: 30, meaningW: 30 }),
    ).toThrow(/sum to 100/);
  });
});

describe("detectSectionQualityFlags", () => {
  it("AC-03.3: flags LOW_VARIANCE and TOO_FAST", () => {
    expect(
      detectSectionQualityFlags([3, 3, 3, 3, 3], [400, 500, 600, 300, 450]),
    ).toEqual(["LOW_VARIANCE", "TOO_FAST"]);
    expect(
      detectSectionQualityFlags(
        [1, 3, 5, 2, 4],
        [1200, 1500, 1100, 1400, 1300],
      ),
    ).toEqual([]);
  });
});

describe("scorePathways", () => {
  const occupations: OccupationRecord[] = [
    makeOcc({ id: "o1", code: "O1", titleId: "Keamanan Siber" }),
    makeOcc({
      id: "o2",
      code: "O2",
      titleId: "Analis Sistem",
      colRiCritical: false,
    }),
    makeOcc({
      id: "o3",
      code: "O3",
      titleId: "Auditor Teknologi",
      skillsTags: ["audit", "risk-analysis", "security", "compliance", "sql"],
    }),
    makeOcc({
      id: "o4",
      code: "O4",
      titleId: "Manajer Proyek IT",
      skillsTags: [
        "risk-analysis",
        "security",
        "planning",
        "agile",
        "stakeholder",
      ],
    }),
    makeOcc({
      id: "o5",
      code: "O5",
      titleId: "Teknisi Jaringan Industri",
      skillsTags: ["networking", "linux", "hardware"],
    }),
  ];

  const studyPrograms: StudyProgramRecord[] = [
    makeProg({
      id: "p1",
      code: "P1",
      nameId: "Teknik Informatika",
      programFamily: "computing",
      isTop10PopularNational: true,
    }),
    makeProg({
      id: "p2",
      code: "P2",
      nameId: "Sistem Informasi",
      programFamily: "computing",
      isTop10PopularNational: true,
    }),
    makeProg({
      id: "p3",
      code: "P3",
      nameId: "Akuntansi Forensik",
      programFamily: "finance",
      isTop10PopularNational: false,
    }),
    makeProg({
      id: "p4",
      code: "P4",
      nameId: "Manajemen Operasi",
      programFamily: "business",
      isTop10PopularNational: false,
    }),
    makeProg({
      id: "p5",
      code: "P5",
      nameId: "D4 Teknologi Rekayasa Komputer Jaringan",
      degreeLevel: "D4",
      programFamily: "engineering-applied",
      isTop10PopularNational: false,
      entryChannels: ["VOCATIONAL_D3_D4", "MANDIRI_PTN", "PTS"],
    }),
  ];

  it("AC-04.1: produces identical output across repeated runs", () => {
    const run1 = scorePathways(baseProfile, occupations, studyPrograms);
    const run2 = scorePathways(baseProfile, occupations, studyPrograms);
    expect(run1).toEqual(run2);
  });

  it("AC-04.2: returns 5-path portfolio (2 Primary, 2 Adjacent, 1 Long-Tail) with D3/D4 for GAP_YEAR", () => {
    const result = scorePathways(baseProfile, occupations, studyPrograms);
    expect(result.items).toHaveLength(5);
    expect(result.items.map((i) => i.slotType)).toEqual([
      "PRIMARY_FIT",
      "PRIMARY_FIT",
      "ADJACENT_PIVOT",
      "ADJACENT_PIVOT",
      "LONG_TAIL",
    ]);
    expect(result.items[4].studyProgram.isTop10PopularNational).toBe(false);
    expect(
      result.items.some(
        (i) =>
          i.studyProgram.degreeLevel === "D3" ||
          i.studyProgram.degreeLevel === "D4",
      ),
    ).toBe(true);
    expect(result.confidenceLevel).toBe("HIGH");
  });
});
