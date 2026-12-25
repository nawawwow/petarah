export const ADMISSION_RULES_YEAR = 2027 as const;
export const MIN_GRADUATION_YEAR = ADMISSION_RULES_YEAR - 2; // 2025
export const PAKET_C_MAX_AGE_ON_JULY_1 = 25 as const;

export type PathwayStatus = "GAP_YEAR" | "YEAR1_UNDECIDED";
export type SchoolType = "SMA" | "MA" | "SMK" | "MAK" | "PAKET_C";

export type AllowedChannel =
  | "UTBK_SNBT"
  | "MANDIRI_PTN"
  | "MANDIRI_PTN_POLICY_DEPENDENT"
  | "PTS"
  | "VOCATIONAL_D3_D4"
  | "CERTIFICATION";

export type EligibilityReasonCode =
  | "ELIGIBLE_WITHIN_3_YEAR_WINDOW"
  | "REASON_PRIOR_SNBP_PASS"
  | "REASON_GRADUATION_WINDOW_EXPIRED"
  | "REASON_PAKET_C_AGE_LIMIT";

export interface EligibilityInput {
  pathwayStatus: PathwayStatus;
  schoolType: SchoolType;
  graduationYear: number;
  passedSnbpPreviously: boolean;
  ageOnJuly1: number;
}

export interface EligibilityResult {
  rulesYear: typeof ADMISSION_RULES_YEAR;
  snbtEligible: boolean;
  eligibilityReasonCode: EligibilityReasonCode;
  allowedChannels: readonly AllowedChannel[];
  reminders: readonly string[];
}

const ELIGIBLE_CHANNELS: readonly AllowedChannel[] = [
  "UTBK_SNBT",
  "MANDIRI_PTN",
  "PTS",
  "VOCATIONAL_D3_D4",
];

const INELIGIBLE_CHANNELS: readonly AllowedChannel[] = [
  "MANDIRI_PTN_POLICY_DEPENDENT",
  "PTS",
  "VOCATIONAL_D3_D4",
  "CERTIFICATION",
];

/**
 * Computes SNPMB 2027 UTBK-SNBT eligibility for gap-year and undecided year-1 adults.
 * Pure, deterministic, and decoupled from MCDA scoring weights.
 */
export function computeEligibility2027(
  input: EligibilityInput,
): EligibilityResult {
  if (input.passedSnbpPreviously) {
    return {
      rulesYear: ADMISSION_RULES_YEAR,
      snbtEligible: false,
      eligibilityReasonCode: "REASON_PRIOR_SNBP_PASS",
      allowedChannels: INELIGIBLE_CHANNELS,
      reminders: [
        "Peserta yang pernah dinyatakan lulus SNBP sebelumnya tidak dapat mengikuti UTBK-SNBT 2027.",
        "Jelajahi jalur Mandiri PTN (sesuai kebijakan kampus), PTS, Politeknik D3/D4, atau sertifikasi.",
      ],
    };
  }

  if (input.graduationYear < MIN_GRADUATION_YEAR) {
    return {
      rulesYear: ADMISSION_RULES_YEAR,
      snbtEligible: false,
      eligibilityReasonCode: "REASON_GRADUATION_WINDOW_EXPIRED",
      allowedChannels: INELIGIBLE_CHANNELS,
      reminders: [
        "UTBK-SNBT 2027 hanya terbuka untuk lulusan tahun 2025, 2026, dan 2027 (3 tahun terakhir sesuai aturan snpmb.id).",
        "Pertimbangkan jalur Mandiri PTN (cek batas usia/tahun lulus tiap kampus), PTS, D3/D4, atau sertifikasi.",
      ],
    };
  }

  if (
    input.schoolType === "PAKET_C" &&
    input.ageOnJuly1 > PAKET_C_MAX_AGE_ON_JULY_1
  ) {
    return {
      rulesYear: ADMISSION_RULES_YEAR,
      snbtEligible: false,
      eligibilityReasonCode: "REASON_PAKET_C_AGE_LIMIT",
      allowedChannels: INELIGIBLE_CHANNELS,
      reminders: [
        "Lulusan Paket C harus berusia maksimal 25 tahun per 1 Juli 2027 untuk mengikuti UTBK-SNBT.",
        "Fokuskan opsi pada PTS, Universitas Terbuka, Politeknik D3/D4, atau jalur sertifikasi.",
      ],
    };
  }

  const reminders: string[] = [
    "Buat akun SNPMB baru di portal.snpmb.id (akun tahun lalu tidak dapat dipakai ulang).",
    input.schoolType === "PAKET_C"
      ? "Siapkan ijazah resmi Paket C (usia maksimal 25 tahun per 1 Juli 2027)."
      : "Siapkan ijazah fisik SMA/SMK/MA/MAK/sederajat.",
  ];

  if (input.pathwayStatus === "YEAR1_UNDECIDED") {
    reminders.push(
      "Pastikan tidak ada aturan kampus asal atau beasiswa yang melarang pendaftaran ulang.",
    );
  }

  return {
    rulesYear: ADMISSION_RULES_YEAR,
    snbtEligible: true,
    eligibilityReasonCode: "ELIGIBLE_WITHIN_3_YEAR_WINDOW",
    allowedChannels: ELIGIBLE_CHANNELS,
    reminders,
  };
}
