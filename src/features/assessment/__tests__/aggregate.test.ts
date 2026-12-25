import { describe, expect, it } from "vitest";
import {
  aggregateAcademics,
  aggregateWorkValuesAndWam,
  wamPointsToWeights,
} from "../aggregate";
import {
  ACADEMIC_CLUSTER_ITEMS,
  WAM_DIMENSIONS,
  WORK_VALUES_ITEMS,
} from "../items";

describe("descriptive MCQ item banks and 10-point W-A-M metadata", () => {
  it("defines 6 work values and 5 academic MCQ items with [25, 50, 75, 100] scores", () => {
    expect(WORK_VALUES_ITEMS).toHaveLength(6);
    for (const q of WORK_VALUES_ITEMS) {
      expect(q.options).toHaveLength(4);
      expect(q.options.map((o) => o.score)).toEqual([25, 50, 75, 100]);
    }

    expect(ACADEMIC_CLUSTER_ITEMS).toHaveLength(5);
    for (const q of ACADEMIC_CLUSTER_ITEMS) {
      expect(q.options).toHaveLength(4);
      expect(q.options.map((o) => o.score)).toEqual([25, 50, 75, 100]);
    }

    expect(WAM_DIMENSIONS).toHaveLength(3);
  });

  it("converts valid 10-point W-A-M allocations to percentage weights", () => {
    expect(
      wamPointsToWeights({ wealthPoints: 4, autonomyPoints: 3, meaningPoints: 3 }),
    ).toEqual({ wealthW: 40, autonomyW: 30, meaningW: 30 });

    expect(
      wamPointsToWeights({ wealthPoints: 10, autonomyPoints: 0, meaningPoints: 0 }),
    ).toEqual({ wealthW: 100, autonomyW: 0, meaningW: 0 });
  });

  it("rejects W-A-M allocations that do not sum to 10 or contain non-integers", () => {
    expect(() =>
      wamPointsToWeights({ wealthPoints: 5, autonomyPoints: 5, meaningPoints: 1 }),
    ).toThrow(/sum to 10/);

    expect(() =>
      wamPointsToWeights({ wealthPoints: 2.5, autonomyPoints: 5, meaningPoints: 2.5 }),
    ).toThrow(/integers/);
  });

  it("aggregates both new MCQ (25..100) and legacy Likert (1..5) inputs accurately", () => {
    const newResult = aggregateWorkValuesAndWam({
      workValues: {
        achievement: 100,
        independence: 75,
        recognition: 50,
        relationships: 25,
        support: 75,
        workingConditions: 100,
      },
      wamPoints: { wealthPoints: 5, autonomyPoints: 2, meaningPoints: 3 },
    });
    expect(newResult.workValues).toEqual({
      achievement: 100,
      independence: 75,
      recognition: 50,
      relationships: 25,
      support: 75,
      workingConditions: 100,
    });
    expect(newResult.wamWeights).toEqual({
      wealthW: 50,
      autonomyW: 20,
      meaningW: 30,
    });

    const legacyResult = aggregateWorkValuesAndWam({
      workValues: { achievement: 5, independence: 1 },
      wamWeights: { wealthW: 40, autonomyW: 30, meaningW: 30 },
    });
    expect(legacyResult.workValues.achievement).toBe(100);
    expect(legacyResult.workValues.independence).toBe(0);
    expect(legacyResult.wamWeights).toEqual({
      wealthW: 40,
      autonomyW: 30,
      meaningW: 30,
    });

    expect(
      aggregateAcademics({
        math: 75,
        science: 50,
        language: 100,
        social: 25,
        technical: 100,
      }),
    ).toEqual({
      math: 75,
      science: 50,
      language: 100,
      social: 25,
      technical: 100,
    });
    expect(aggregateAcademics({ math: 5, science: 3 }).math).toBe(100);
    expect(aggregateAcademics({ math: 5, science: 3 }).science).toBe(50);
  });
});
