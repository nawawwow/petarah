export const APP_CONFIG = {
  brandName: "Petarah",
  tagline: "Peta arah menuju masa depan.",
  sessionCookieName: "petarah_session",
  sessionTtlDays: 30,
  otpExpiryMinutes: 10,
  otpMaxAttempts: 5,
  consentVersion: "2026-12-23.v1",
  disclaimerVersion: "2026-12-23.v1",
  datasetVersion: "starter-v2026.12.1",
  scoringVersion: "2.0.0" as const,
  admissionRulesYear: 2027,
  defaultUnlockPriceIdr: 49_000,
  erasureSlaBusinessDays: 7,
  attributionText:
    "Data taksonomi okupasi berasal dari O*NET (U.S. Department of Labor/ETA) dan ESCO (European Commission), digunakan di bawah lisensi CC BY 4.0. Referensi lokal: BPS Sakernas Agustus 2025, Kemnaker Critical Occupation List (COL RI), data.kemdiktisaintek.go.id, dan aturan resmi SNPMB.",
  nonClinicalDisclaimerId:
    "Petarah adalah alat bantu eksplorasi jurusan dan karier berbasis bukti (non-klinis). Hasil asesmen bukan diagnosis psikologis, tes IQ resmi, ataupun jaminan kelulusan SNBT/penempatan kerja sesuai UU No. 23 Tahun 2022.",
} as const;

export function getUnlockPriceIdr(): number {
  const raw = process.env.UNLOCK_PRICE_IDR;
  if (!raw) return APP_CONFIG.defaultUnlockPriceIdr;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return APP_CONFIG.defaultUnlockPriceIdr;
  }
  return parsed;
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
