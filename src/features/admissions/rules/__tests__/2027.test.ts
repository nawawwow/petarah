import { describe, expect, it } from "vitest";
import { computeEligibility2027 } from "../2027";

describe("computeEligibility2027", () => {
  it("AC-02.1: marks 2025/2026 SMA/MA/SMK/MAK graduates without prior SNBP as eligible", () => {
    const result = computeEligibility2027({
      pathwayStatus: "GAP_YEAR",
      schoolType: "SMA",
      graduationYear: 2026,
      passedSnbpPreviously: false,
      ageOnJuly1: 19,
    });

    expect(result.rulesYear).toBe(2027);
    expect(result.snbtEligible).toBe(true);
    expect(result.eligibilityReasonCode).toBe("ELIGIBLE_WITHIN_3_YEAR_WINDOW");
    expect(result.allowedChannels).toContain("UTBK_SNBT");
  });

  it("allows boundary graduation year 2025", () => {
    const result = computeEligibility2027({
      pathwayStatus: "GAP_YEAR",
      schoolType: "SMK",
      graduationYear: 2025,
      passedSnbpPreviously: false,
      ageOnJuly1: 20,
    });

    expect(result.snbtEligible).toBe(true);
  });

  it("AC-02.2: rejects graduation year 2024 or earlier", () => {
    const result = computeEligibility2027({
      pathwayStatus: "GAP_YEAR",
      schoolType: "SMA",
      graduationYear: 2024,
      passedSnbpPreviously: false,
      ageOnJuly1: 22,
    });

    expect(result.snbtEligible).toBe(false);
    expect(result.eligibilityReasonCode).toBe(
      "REASON_GRADUATION_WINDOW_EXPIRED",
    );
    expect(result.allowedChannels).not.toContain("UTBK_SNBT");
  });

  it("AC-02.2: rejects users who previously passed SNBP", () => {
    const result = computeEligibility2027({
      pathwayStatus: "YEAR1_UNDECIDED",
      schoolType: "MA",
      graduationYear: 2026,
      passedSnbpPreviously: true,
      ageOnJuly1: 19,
    });

    expect(result.snbtEligible).toBe(false);
    expect(result.eligibilityReasonCode).toBe("REASON_PRIOR_SNBP_PASS");
  });

  it("AC-02.3: allows Paket C at age 25 and rejects age 26 on July 1", () => {
    const eligible = computeEligibility2027({
      pathwayStatus: "GAP_YEAR",
      schoolType: "PAKET_C",
      graduationYear: 2026,
      passedSnbpPreviously: false,
      ageOnJuly1: 25,
    });
    const ineligible = computeEligibility2027({
      pathwayStatus: "GAP_YEAR",
      schoolType: "PAKET_C",
      graduationYear: 2026,
      passedSnbpPreviously: false,
      ageOnJuly1: 26,
    });

    expect(eligible.snbtEligible).toBe(true);
    expect(ineligible.snbtEligible).toBe(false);
    expect(ineligible.eligibilityReasonCode).toBe("REASON_PAKET_C_AGE_LIMIT");
  });
});
