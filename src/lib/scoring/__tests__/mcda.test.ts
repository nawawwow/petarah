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

  it("sets BEST_AVAILABLE_EXPLORATION when all non-top-10 candidates score below 60", () => {
    const weakOcc = makeOcc({
      id: "o-weak",
      code: "O-WEAK",
      riasec: { R: 0, I: 0, A: 100, S: 100, E: 0, C: 0 },
      targetTraits: { O: 0, C: 0, E: 100, A: 0, N: 100 },
      workValues: {
        achievement: 0,
        independence: 0,
        recognition: 100,
        relationships: 0,
        support: 0,
        workingConditions: 0,
      },
      wamProfile: { wealth: 0, autonomy: 0, meaning: 0 },
      ateExposure: 0.95,
      shields: { P1: false, P2: false, P3: false, P4: false },
      colRiCritical: false,
      demandOutlookScore: 10,
      localMedianPayIndex: 10,
    });
    const weakLongTailProg = makeProg({
      id: "p-lt",
      code: "P-LT",
      nameId: "Kajian Alternatif",
      programFamily: "humanities",
      academicWeights: { math: 0, science: 0, language: 100, social: 100, technical: 0 },
      isTop10PopularNational: false,
      typicalTuitionBand: "HIGH",
      entryChannels: ["PTS"],
    });
    const top10Progs = [
      makeProg({ id: "tp1", code: "TP1", programFamily: "computing", isTop10PopularNational: true }),
      makeProg({ id: "tp2", code: "TP2", programFamily: "engineering", isTop10PopularNational: true }),
      makeProg({ id: "tp3", code: "TP3", programFamily: "finance", isTop10PopularNational: true }),
      makeProg({ id: "tp4", code: "TP4", programFamily: "business", isTop10PopularNational: true }),
      weakLongTailProg,
    ];
    const occList = [
      makeOcc({ id: "to1", code: "TO1" }),
      makeOcc({ id: "to2", code: "TO2" }),
      makeOcc({ id: "to3", code: "TO3" }),
      makeOcc({ id: "to4", code: "TO4" }),
      weakOcc,
    ];
    const crosswalk = [
      { occupationId: "to1", studyProgramId: "tp1", relevanceWeight: 1 },
      { occupationId: "to2", studyProgramId: "tp2", relevanceWeight: 0.9 },
      { occupationId: "to3", studyProgramId: "tp3", relevanceWeight: 0.85 },
      { occupationId: "to4", studyProgramId: "tp4", relevanceWeight: 0.8 },
      { occupationId: "o-weak", studyProgramId: "p-lt", relevanceWeight: 0.5 },
    ];

    const result = scorePathways(baseProfile, occList, top10Progs, {
      scoringVersion: "2.0.0",
      crosswalk,
    });
    expect(result.items[4].slotType).toBe("LONG_TAIL");
    expect(result.items[4].totalScore).toBeLessThan(60);
    expect(result.items[4].portfolioNote).toBe("BEST_AVAILABLE_EXPLORATION");
  });

  it("swaps slot 4 for a D3/D4 option when all top 5 pathways are S1 for SMK/GAP_YEAR", () => {
    const swapOccs: OccupationRecord[] = [
      ...occupations,
      makeOcc({
        id: "o6",
        code: "O6",
        titleId: "Analis Tata Kelola Data",
        colRiCritical: false,
        demandOutlookScore: 76,
        skillsTags: ["sql", "governance", "documentation", "reporting"],
      }),
    ];
    const s1Programs = [
      makeProg({ id: "sp1", code: "SP1", programFamily: "computing", degreeLevel: "S1", isTop10PopularNational: true }),
      makeProg({ id: "sp2", code: "SP2", programFamily: "computing", degreeLevel: "S1", isTop10PopularNational: true }),
      makeProg({ id: "sp3", code: "SP3", programFamily: "finance", degreeLevel: "S1", isTop10PopularNational: true }),
      makeProg({ id: "sp4", code: "SP4", programFamily: "business", degreeLevel: "S1", isTop10PopularNational: true }),
      makeProg({ id: "sp5", code: "SP5", programFamily: "systems", degreeLevel: "S1", isTop10PopularNational: false }),
      makeProg({ id: "sp6", code: "SP6", programFamily: "data", degreeLevel: "S1", isTop10PopularNational: false }),
      makeProg({
        id: "dp1",
        code: "DP1",
        nameId: "D4 Rekayasa Keamanan Siber",
        programFamily: "applied-computing",
        degreeLevel: "D4",
        isTop10PopularNational: false,
        // Slightly lower academic fit & higher tuition so all top 5 are S1 before the swap rule runs
        academicWeights: { math: 60, science: 60, language: 60, social: 60, technical: 65 },
        typicalTuitionBand: "HIGH",
        entryChannels: ["VOCATIONAL_D3_D4", "MANDIRI_PTN", "PTS"],
      }),
    ];
    const crosswalk = [
      { occupationId: "o1", studyProgramId: "sp1", relevanceWeight: 1 },
      { occupationId: "o2", studyProgramId: "sp2", relevanceWeight: 1 },
      { occupationId: "o3", studyProgramId: "sp3", relevanceWeight: 1 },
      { occupationId: "o4", studyProgramId: "sp4", relevanceWeight: 1 },
      { occupationId: "o5", studyProgramId: "sp5", relevanceWeight: 1 },
      { occupationId: "o6", studyProgramId: "sp6", relevanceWeight: 0.9 },
      { occupationId: "o1", studyProgramId: "dp1", relevanceWeight: 0.85 },
    ];
    const gapYearSmaProfile: StudentProfile = {
      ...baseProfile,
      pathwayStatus: "GAP_YEAR",
      schoolType: "SMA",
    };
    const result = scorePathways(gapYearSmaProfile, swapOccs, s1Programs, {
      scoringVersion: "2.0.0",
      crosswalk,
    });

    expect(result.items).toHaveLength(5);
    expect(result.items[0].studyProgram.degreeLevel).toBe("S1");
    expect(result.items[3].studyProgram.degreeLevel).toBe("D4");
    expect(result.items[3].slotType).toBe("ADJACENT_PIVOT");
    expect(result.items[4].studyProgram.degreeLevel).toBe("S1");
  });

  it("propagates qualityFlags to LOW confidence level", () => {
    const flagged: StudentProfile = {
      ...baseProfile,
      qualityFlags: ["LOW_VARIANCE"],
    };
    const result = scorePathways(flagged, occupations, studyPrograms);
    expect(result.confidenceLevel).toBe("LOW");
    expect(result.qualityFlags).toEqual(["LOW_VARIANCE"]);
  });

  it("restricts candidates strictly to explicit crosswalk pairs", () => {
    const crosswalk = [
      { occupationId: "o1", studyProgramId: "p1", relevanceWeight: 1 },
      { occupationId: "o2", studyProgramId: "p2", relevanceWeight: 1 },
      { occupationId: "o3", studyProgramId: "p3", relevanceWeight: 1 },
      { occupationId: "o4", studyProgramId: "p4", relevanceWeight: 1 },
      { occupationId: "o5", studyProgramId: "p5", relevanceWeight: 1 },
    ];
    const result = scorePathways(baseProfile, occupations, studyPrograms, {
      scoringVersion: "2.0.0",
      crosswalk,
    });
    const allowedCodes = new Set(["O1::P1", "O2::P2", "O3::P3", "O4::P4", "O5::P5"]);
    expect(result.items.every((item) => allowedCodes.has(item.pathwayCode))).toBe(true);
  });

  it("prefers distinct study programs in PRIMARY_FIT when top occupations share a program", () => {
    const sharedCrosswalk = [
      { occupationId: "o1", studyProgramId: "p1", relevanceWeight: 1 },
      { occupationId: "o2", studyProgramId: "p1", relevanceWeight: 1 },
      { occupationId: "o2", studyProgramId: "p2", relevanceWeight: 0.9 },
      { occupationId: "o3", studyProgramId: "p3", relevanceWeight: 1 },
      { occupationId: "o4", studyProgramId: "p4", relevanceWeight: 1 },
      { occupationId: "o5", studyProgramId: "p5", relevanceWeight: 1 },
    ];
    const result = scorePathways(baseProfile, occupations, studyPrograms, {
      scoringVersion: "2.0.0",
      crosswalk: sharedCrosswalk,
    });
    expect(result.items[0].slotType).toBe("PRIMARY_FIT");
    expect(result.items[1].slotType).toBe("PRIMARY_FIT");
    expect(result.items[0].studyProgram.id).not.toBe(
      result.items[1].studyProgram.id,
    );
    expect(new Set(result.items.map((i) => i.studyProgram.id)).size).toBe(5);
  });
});
