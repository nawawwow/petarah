export type RealityTestPillar = "EXPLORE" | "EXPERIENCE" | "THINK";

export interface MissionTemplate {
  pillar: RealityTestPillar;
  missionKey: string;
  titleId: string;
  summaryId: string;
  checklistId: readonly string[];
}

/**
 * Generates OECD-aligned Explore / Experience / Think Reality-Test missions
 * parameterized by the pathway's study program and occupation.
 */
export function buildDefaultMissions(
  programTitle: string,
  occupationTitle: string,
): readonly MissionTemplate[] {
  return [
    {
      pillar: "EXPLORE",
      missionKey: "explore-practitioner-interview",
      titleId: `Wawancara 1 praktisi ${occupationTitle}`,
      summaryId:
        "Kirim pesan singkat ke alumni kampus/SMK atau LinkedIn untuk memahami keseharian kerja nyata selama 15–20 menit.",
      checklistId: [
        "Seperti apa 3 tugas yang paling sering Anda kerjakan dalam seminggu?",
        "Bagian mana dari pekerjaan ini yang paling banyak dibantu AI sekarang?",
        "Keterampilan manusia apa yang paling menentukan agar tidak mudah tergantikan?",
        "Apa kesalahan terbesar mahasiswa baru atau lulusan baru di bidang ini?",
        "Jika harus memilih ulang jalur D3/D4/S1 atau sertifikasi, apa saran Anda?",
      ],
    },
    {
      pillar: "EXPERIENCE",
      missionKey: "experience-mini-project",
      titleId: `Mini-proyek 1–2 minggu: ${occupationTitle}`,
      summaryId:
        "Uji apakah kamu menikmati proses kerjanya dengan membuat artefak kecil sambil menggunakan AI secara kritis dan mencatat evaluasimu sendiri.",
      checklistId: [
        `Buat 1 hasil sederhana terkait ${occupationTitle} (ringkasan studi kasus, sketsa, analisis tabel, atau simulasi).`,
        "Gunakan AI sebagai asisten draf, lalu verifikasi sendiri minimal 3 fakta/keputusan.",
        "Catat: bagian mana yang terasa seru vs bagian mana yang membuat cepat lelah?",
      ],
    },
    {
      pillar: "THINK",
      missionKey: "think-cost-accreditation",
      titleId: `Cek biaya, akreditasi & jalur masuk ${programTitle}`,
      summaryId:
        "Pastikan pilihan tetap realistis secara aturan masuk, biaya keluarga, dan akreditasi resmi sebelum memutuskan.",
      checklistId: [
        "Periksa status akreditasi program studi di BAN-PT / LAM resmi.",
        "Bandingkan rentang UKT/SPP dan peluang beasiswa KIP-Kuliah atau daerah.",
        "Siapkan rencana A (jalur utama) dan rencana B (PTS / D3-D4 / sertifikasi).",
      ],
    },
  ];
}
