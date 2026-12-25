import { describe, expect, it } from "vitest";
import { computeEligibility2027 } from "@/features/admissions/rules/2027";
import {
  scorePathways,
  type CrosswalkEntry,
  type OccupationRecord,
  type StudentProfile,
  type StudyProgramRecord,
} from "@/lib/scoring";
import { CROSSWALK_SEEDS } from "../data/crosswalk";
import { OCCUPATION_SEEDS } from "../data/occupations";
import { STUDY_PROGRAM_SEEDS } from "../data/study-programs";

describe("starter crosswalk seed integrity", () => {
  it("contains 30 study programs and 35 occupations with unique codes and CC BY 4.0 sources", () => {
    expect(STUDY_PROGRAM_SEEDS.length).toBeGreaterThanOrEqual(30);
    expect(OCCUPATION_SEEDS.length).toBeGreaterThanOrEqual(35);

    const progCodes = new Set(STUDY_PROGRAM_SEEDS.map((p) => p.code));
    const occCodes = new Set(OCCUPATION_SEEDS.map((o) => o.code));
    expect(progCodes.size).toBe(STUDY_PROGRAM_SEEDS.length);
    expect(occCodes.size).toBe(OCCUPATION_SEEDS.length);

    for (const occ of OCCUPATION_SEEDS) {
      expect(occ.sourceRef.length).toBeGreaterThan(0);
      expect(occ.ateExposure).toBeGreaterThanOrEqual(0);
      expect(occ.ateExposure).toBeLessThanOrEqual(1);
      // Never fabricate local salary as 0 (AC-04.5)
      if (occ.localMedianPayIndex !== null) {
        expect(occ.localMedianPayIndex).toBeGreaterThan(0);
      }
      expect(occ.skillsTags.length).toBeGreaterThanOrEqual(3);
    }

    for (const prog of STUDY_PROGRAM_SEEDS) {
      expect(prog.sourceRef.length).toBeGreaterThan(0);
      expect(prog.entryChannels.length).toBeGreaterThan(0);
    }
  });

  it("has valid crosswalk references covering every study program and occupation", () => {
    const progCodes = new Set(STUDY_PROGRAM_SEEDS.map((p) => p.code));
    const occCodes = new Set(OCCUPATION_SEEDS.map((o) => o.code));
    const coveredProgs = new Set<string>();
    const coveredOccs = new Set<string>();

    for (const edge of CROSSWALK_SEEDS) {
      expect(progCodes.has(edge.studyProgramCode)).toBe(true);
      expect(occCodes.has(edge.occupationCode)).toBe(true);
      expect(edge.relevanceWeight).toBeGreaterThan(0);
      expect(edge.relevanceWeight).toBeLessThanOrEqual(1);
      coveredProgs.add(edge.studyProgramCode);
      coveredOccs.add(edge.occupationCode);
    }

    expect(coveredProgs.size).toBe(STUDY_PROGRAM_SEEDS.length);
    expect(coveredOccs.size).toBe(OCCUPATION_SEEDS.length);
  });

  it("includes balanced S1, D4, D3, and CERT pathways and produces valid 5-path portfolios", () => {
    const levels = new Set(STUDY_PROGRAM_SEEDS.map((p) => p.degreeLevel));
    expect(levels).toEqual(new Set(["S1", "D4", "D3", "CERT"]));

    const occupations: OccupationRecord[] = OCCUPATION_SEEDS.map((o) => ({
      id: o.code,
      code: o.code,
      titleId: o.titleId,
      riasec: o.riasec,
      targetTraits: o.targetTraits,
      workValues: o.workValues,
      wamProfile: o.wamProfile,
      ateExposure: o.ateExposure,
      shields: o.shields,
      colRiCritical: o.colRiCritical,
      demandOutlookScore: o.demandOutlookScore,
      localMedianPayIndex: o.localMedianPayIndex,
      skillsTags: o.skillsTags,
      sources: [o.sourceRef],
      dataUpdatedAt: o.dataUpdatedAt,
    }));

    const programs: StudyProgramRecord[] = STUDY_PROGRAM_SEEDS.map((p) => ({
      id: p.code,
      code: p.code,
      nameId: p.nameId,
      degreeLevel: p.degreeLevel,
      programFamily: p.programFamily,
      academicWeights: p.academicWeights,
      isTop10PopularNational: p.isTop10PopularNational,
      typicalTuitionBand: p.typicalTuitionBand,
      entryChannels: p.entryChannels,
      sourceRef: p.sourceRef,
      dataUpdatedAt: p.dataUpdatedAt,
    }));

    const crosswalk: CrosswalkEntry[] = CROSSWALK_SEEDS.map((e) => ({
      studyProgramId: e.studyProgramCode,
      occupationId: e.occupationCode,
      relevanceWeight: e.relevanceWeight,
    }));

    const profile: StudentProfile = {
      pathwayStatus: "GAP_YEAR",
      schoolType: "SMK",
      budgetBand: "LOW",
      eligibility: computeEligibility2027({
        pathwayStatus: "GAP_YEAR",
        schoolType: "SMK",
        graduationYear: 2026,
        passedSnbpPreviously: false,
        ageOnJuly1: 19,
      }),
      riasec: { R: 82, I: 76, A: 30, S: 45, E: 42, C: 68 },
      bigFive: { O: 74, C: 82, E: 50, A: 64, N: 34 },
      workValues: {
        achievement: 80,
        independence: 68,
        recognition: 50,
        relationships: 56,
        support: 72,
        workingConditions: 74,
      },
      wamWeights: { wealthW: 40, autonomyW: 30, meaningW: 30 },
      academics: { math: 74, science: 78, language: 54, social: 50, technical: 92 },
    };

    const result = scorePathways(profile, occupations, programs, {
      scoringVersion: "2.0.0",
      crosswalk,
    });

    expect(result.items).toHaveLength(5);
    expect(new Set(result.items.map((i) => i.studyProgram.id)).size).toBe(5);
    expect(result.items[4].slotType).toBe("LONG_TAIL");
    expect(result.items[4].studyProgram.isTop10PopularNational).toBe(false);
    expect(result.items[0].marketDataStatus).toBe("PARTIAL_NO_LOCAL_PAY");
    expect(
      result.items.some(
        (i) => i.studyProgram.degreeLevel === "D3" || i.studyProgram.degreeLevel === "D4",
      ),
    ).toBe(true);
  });
});
