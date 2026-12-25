import type {
  AcademicClusters,
  BigFiveVector,
  RiasecVector,
  WorkValuesVector,
} from "@/lib/scoring/types";

export interface LikertItem<TDimension extends string> {
  id: string;
  dimension: TDimension;
  textId: string;
  reverse?: boolean;
}

/**
 * Concise MVP assessment bank (~5-7 minutes on mobile).
 * All items are original Bahasa Indonesia drafts inspired by public-domain constructs
 * (O*NET Interest Profiler & IPIP Big Five). Must undergo pilot reliability testing
 * (Cronbach alpha >= 0.70) before public launch; zero proprietary CAAS/CDSE items used.
 */
export const RIASEC_ITEMS: readonly LikertItem<keyof RiasecVector>[] = [
  { id: "r1", dimension: "R", textId: "Merakit, memperbaiki, atau merawat alat dan perangkat keras." },
  { id: "r2", dimension: "R", textId: "Bekerja langsung di lapangan, bengkel, laboratorium, atau lokasi proyek." },
  { id: "r3", dimension: "R", textId: "Mengukur, memetakan, atau mengoperasikan mesin dan instrumen teknis." },
  { id: "i1", dimension: "I", textId: "Menganalisis data atau pola untuk mencari akar sebuah masalah." },
  { id: "i2", dimension: "I", textId: "Melakukan riset mendalam sebelum mengambil kesimpulan." },
  { id: "i3", dimension: "I", textId: "Memecahkan persoalan logika, sains, atau sistem yang kompleks." },
  { id: "a1", dimension: "A", textId: "Merancang visual, cerita, antarmuka, atau ide kreatif baru." },
  { id: "a2", dimension: "A", textId: "Bekerja dengan ruang kebebasan berekspresi tanpa format kaku." },
  { id: "a3", dimension: "A", textId: "Mengubah konsep rumit menjadi karya komunikasi yang mudah dipahami." },
  { id: "s1", dimension: "S", textId: "Mendengarkan, membimbing, atau membantu orang lain memahami sesuatu." },
  { id: "s2", dimension: "S", textId: "Merawat kesejahteraan fisik, belajar, atau emosi orang di sekitar." },
  { id: "s3", dimension: "S", textId: "Bekerja dalam tim untuk menyelesaikan masalah komunitas." },
  { id: "e1", dimension: "E", textId: "Meyakinkan orang lain agar mendukung ide atau rencana proyek." },
  { id: "e2", dimension: "E", textId: "Mengambil peran koordinator saat tim membutuhkan arah keputusan." },
  { id: "e3", dimension: "E", textId: "Mencari peluang usaha, kolaborasi, atau strategi pertumbuhan." },
  { id: "c1", dimension: "C", textId: "Menyusun jadwal, catatan, atau prosedur kerja secara rapi dan teliti." },
  { id: "c2", dimension: "C", textId: "Memeriksa angka, dokumen, atau aturan agar bebas dari kekeliruan." },
  { id: "c3", dimension: "C", textId: "Menjalankan proses terstruktur dengan standar kualitas yang jelas." },
];

export const BIG_FIVE_ITEMS: readonly LikertItem<keyof BigFiveVector>[] = [
  { id: "b1", dimension: "O", textId: "Saya senang mencoba cara kerja baru yang belum pernah saya lakukan." },
  { id: "b2", dimension: "O", textId: "Saya menikmati diskusi tentang gagasan besar dan masa depan." },
  { id: "b3", dimension: "O", textId: "Saya lebih nyaman hanya dengan rutinitas yang tidak berubah.", reverse: true },
  { id: "b4", dimension: "C", textId: "Saya menyelesaikan tugas penting sesuai jadwal tanpa menunggu menit akhir." },
  { id: "b5", dimension: "C", textId: "Saya memeriksa kembali detail pekerjaan sebelum mengirimkannya." },
  { id: "b6", dimension: "C", textId: "Saya sering menunda pekerjaan hingga tenggat terlalu dekat.", reverse: true },
  { id: "b7", dimension: "E", textId: "Saya merasa berenergi saat berinteraksi dengan orang baru." },
  { id: "b8", dimension: "E", textId: "Saya nyaman membuka percakapan dalam diskusi kelompok." },
  { id: "b9", dimension: "E", textId: "Saya cenderung diam lama saat berada di lingkungan baru.", reverse: true },
  { id: "b10", dimension: "A", textId: "Saya berusaha memahami sudut pandang orang lain saat berbeda pendapat." },
  { id: "b11", dimension: "A", textId: "Saya mudah bekerja sama dan berbagi peran dengan rekan tim." },
  { id: "b12", dimension: "A", textId: "Saya sulit berkompromi saat pendapat saya tidak langsung disetujui.", reverse: true },
  { id: "b13", dimension: "N", textId: "Saya mudah merasa cemas saat menghadapi ketidakpastian rencana." },
  { id: "b14", dimension: "N", textId: "Suasana hati saya mudah terganggu saat menerima kritik tajam." },
  { id: "b15", dimension: "N", textId: "Saya tetap tenang saat rencana berubah mendadak.", reverse: true },
];

export const WORK_VALUES_ITEMS: readonly {
  key: keyof WorkValuesVector;
  labelId: string;
  descriptionId: string;
}[] = [
  {
    key: "achievement",
    labelId: "Dampak & Pencapaian",
    descriptionId: "Melihat hasil nyata dari keterampilan yang saya kuasai.",
  },
  {
    key: "independence",
    labelId: "Kemandirian Kerja",
    descriptionId: "Punya ruang mengatur cara dan waktu menyelesaikan tugas.",
  },
  {
    key: "recognition",
    labelId: "Pengakuan & Kemajuan",
    descriptionId: "Peluang naik jenjang karier, tanggung jawab, dan reputasi jelas.",
  },
  {
    key: "relationships",
    labelId: "Relasi & Dampak Sosial",
    descriptionId: "Bekerja bersama tim suportif dan memberi manfaat bagi orang lain.",
  },
  {
    key: "support",
    labelId: "Dukungan & Kepastian",
    descriptionId: "Arahan yang jelas, lingkungan sehat, dan pelatihan berkelanjutan.",
  },
  {
    key: "workingConditions",
    labelId: "Stabilitas & Kondisi Kerja",
    descriptionId: "Keseimbangan jam kerja, keamanan lingkungan, dan kepastian penghasilan.",
  },
];

/**
 * Original non-clinical readiness items (excluded from S_total v2.0.0 weights;
 * used for guidance copy, Reality-Test scaffolding, and 30-day clarity tracking).
 */
export const READINESS_ITEMS: readonly LikertItem<
  "direction" | "information" | "planning" | "confidence"
>[] = [
  { id: "rd1", dimension: "direction", textId: "Saya sudah memikirkan konsekuensi jangka panjang pilihan jurusan saya." },
  { id: "rd2", dimension: "information", textId: "Saya tahu di mana mencari data prospek kerja yang dapat dipercaya." },
  { id: "rd3", dimension: "planning", textId: "Saya mampu menyusun langkah cadangan jika jalur utama tidak terbuka." },
  { id: "rd4", dimension: "information", textId: "Saya pernah berbicara dengan praktisi atau mahasiswa tentang keseharian bidang tertentu." },
  { id: "rd5", dimension: "confidence", textId: "Saya siap menilai ulang pilihan jurusan jika menemukan fakta baru." },
  { id: "rd6", dimension: "planning", textId: "Saya tahu kendala biaya atau lokasi yang perlu didiskusikan dengan keluarga." },
];

export const ACADEMIC_CLUSTER_ITEMS: readonly {
  key: keyof AcademicClusters;
  labelId: string;
  examplesId: string;
}[] = [
  { key: "math", labelId: "Matematika & Logika", examplesId: "Aljabar, statistika, penalaran numerik" },
  { key: "science", labelId: "Sains & Analisis Alam", examplesId: "Fisika, kimia, biologi, lingkungan" },
  { key: "language", labelId: "Bahasa & Komunikasi", examplesId: "Menulis, membaca kritis, presentasi, bahasa asing" },
  { key: "social", labelId: "Sosial & Humaniora", examplesId: "Ekonomi, sosiologi, sejarah, hukum, interaksi manusia" },
  { key: "technical", labelId: "Teknis & Praktik Terapan", examplesId: "Komputer, bengkel, lab, desain, peralatan" },
];

export const LIKERT_SCALE_OPTIONS = [
  { value: 1, labelId: "Sangat Tidak Sesuai" },
  { value: 2, labelId: "Kurang Sesuai" },
  { value: 3, labelId: "Netral" },
  { value: 4, labelId: "Sesuai" },
  { value: 5, labelId: "Sangat Sesuai" },
] as const;
