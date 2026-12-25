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

export interface MultipleChoiceOption {
  id: string;
  score: 25 | 50 | 75 | 100;
  labelId: string;
}

export interface MultipleChoiceQuestion<TDimension extends string> {
  key: TDimension;
  titleId: string;
  promptId: string;
  options: readonly MultipleChoiceOption[];
}

export interface WamDimensionMeta {
  key: "wealth" | "autonomy" | "meaning";
  pointsKey: "wealthPoints" | "autonomyPoints" | "meaningPoints";
  titleId: string;
  englishTerm: string;
  descriptionId: string;
  examplesId: string;
  tradeOffId: string;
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

export const WORK_VALUES_ITEMS: readonly MultipleChoiceQuestion<
  keyof WorkValuesVector
>[] = [
  {
    key: "achievement",
    titleId: "Dampak & Pencapaian",
    promptId: "Seberapa penting melihat hasil nyata dari kemampuan yang kamu pakai setiap hari?",
    options: [
      { id: "ach-1", score: 25, labelId: "Tidak terlalu penting; selama tugas selesai dan aman, saya sudah cukup puas." },
      { id: "ach-2", score: 50, labelId: "Cukup senang bila hasil terlihat, tapi bukan alasan utama memilih pekerjaan." },
      { id: "ach-3", score: 75, labelId: "Penting bagi saya bisa menyelesaikan target jelas dan memakai keterampilan andalan." },
      { id: "ach-4", score: 100, labelId: "Sangat penting; saya butuh merasa hasil kerja saya benar-benar terasa dan membanggakan." },
    ],
  },
  {
    key: "independence",
    titleId: "Kemandirian Kerja",
    promptId: "Bagaimana kamu lebih nyaman mengatur cara dan waktu kerja sehari-hari?",
    options: [
      { id: "ind-1", score: 25, labelId: "Lebih tenang jika semua langkah dan jadwal sudah ditentukan jelas oleh atasan." },
      { id: "ind-2", score: 50, labelId: "Nyaman mengikuti panduan utama dengan sedikit ruang menyesuaikan detail kecil." },
      { id: "ind-3", score: 75, labelId: "Lebih produktif jika diberi kebebasan memilih cara kerja selama target tercapai." },
      { id: "ind-4", score: 100, labelId: "Sangat penting bagi saya bisa menentukan ritme, metode, dan keputusan kerja secara mandiri." },
    ],
  },
  {
    key: "recognition",
    titleId: "Pengakuan & Kemajuan",
    promptId: "Seberapa penting kenaikan jenjang karier dan pengakuan atas prestasi kerjamu?",
    options: [
      { id: "rec-1", score: 25, labelId: "Tidak mengejar jabatan; saya lebih nyaman fokus bekerja tanpa banyak sorotan." },
      { id: "rec-2", score: 50, labelId: "Cukup diapresiasi wajar oleh tim langsung, tidak wajib naik jabatan cepat." },
      { id: "rec-3", score: 75, labelId: "Penting ada jalur promosi dan tanggung jawab yang bertambah seiring pengalaman." },
      { id: "rec-4", score: 100, labelId: "Sangat penting; reputasi kuat, pengakuan luas, dan peluang memimpin adalah target saya." },
    ],
  },
  {
    key: "relationships",
    titleId: "Relasi & Dampak Sosial",
    promptId: "Seberapa besar peran kebersamaan tim dan manfaat langsung bagi orang lain?",
    options: [
      { id: "rel-1", score: 25, labelId: "Saya lebih nyaman bekerja sendiri dengan interaksi minimal sepanjang hari." },
      { id: "rel-2", score: 50, labelId: "Interaksi secukupnya saat koordinasi tugas saja sudah terasa pas." },
      { id: "rel-3", score: 75, labelId: "Penting bekerja bersama rekan yang kompak dan membantu orang di sekitar." },
      { id: "rel-4", score: 100, labelId: "Sangat penting; saya paling bersemangat bila pekerjaan terasa akrab dan berdampak ke masyarakat." },
    ],
  },
  {
    key: "support",
    titleId: "Dukungan & Kepastian",
    promptId: "Seberapa penting bimbingan atasan, pelatihan rutin, dan lingkungan kerja yang sehat?",
    options: [
      { id: "sup-1", score: 25, labelId: "Saya terbiasa belajar sendiri dan tidak masalah bila arahan awal sangat minim." },
      { id: "sup-2", score: 50, labelId: "Cukup ada bantuan sesekali ketika menghadapi kendala besar." },
      { id: "sup-3", score: 75, labelId: "Penting mendapat arahan jelas, umpan balik rutin, dan kesempatan belajar hal baru." },
      { id: "sup-4", score: 100, labelId: "Sangat penting berada di tim yang suportif, aman secara mental, dan serius membina anggota." },
    ],
  },
  {
    key: "workingConditions",
    titleId: "Stabilitas & Kondisi Kerja",
    promptId: "Seberapa penting jam kerja seimbang, lingkungan aman, dan penghasilan yang stabil?",
    options: [
      { id: "wrk-1", score: 25, labelId: "Siap menerima jam kerja panjang atau kondisi lapangan berubah demi tantangan besar." },
      { id: "wrk-2", score: 50, labelId: "Fleksibel terhadap naik-turun beban kerja selama masih ada waktu istirahat." },
      { id: "wrk-3", score: 75, labelId: "Penting punya penghasilan terprediksi dan jam kerja yang umumnya teratur." },
      { id: "wrk-4", score: 100, labelId: "Sangat penting; keamanan kerja, keseimbangan hidup, dan kestabilan pendapatan jadi syarat utama." },
    ],
  },
];

export const WAM_DIMENSIONS: readonly WamDimensionMeta[] = [
  {
    key: "wealth",
    pointsKey: "wealthPoints",
    titleId: "Penghasilan & Kemapanan",
    englishTerm: "Wealth",
    descriptionId:
      "Seberapa besar kamu memprioritaskan gaji, stabilitas finansial, dan peluang penghasilan tinggi untuk membangun kemandirian ekonomi.",
    examplesId:
      "Contoh: membantu keuangan keluarga, menabung cepat, atau memilih jalur yang bayaran awalnya lebih kompetitif.",
    tradeOffId:
      "Konsekuensinya: pekerjaan berbayar tinggi sering menuntut target ketat, jam kerja lebih padat, atau waktu luang yang lebih sedikit.",
  },
  {
    key: "autonomy",
    pointsKey: "autonomyPoints",
    titleId: "Kebebasan Cara Kerja",
    englishTerm: "Autonomy",
    descriptionId:
      "Seberapa besar kamu memprioritaskan kebebasan mengatur jadwal, lokasi kerja (misalnya fleksibel/remote), dan cara menyelesaikan tugas tanpa diawasi kaku.",
    examplesId:
      "Contoh: kerja berbasis proyek, jam kerja fleksibel, atau bidang kreatif dan teknis yang bisa dikerjakan mandiri.",
    tradeOffId:
      "Konsekuensinya: kebebasan lebih besar menuntut disiplin diri tinggi dan kadang penghasilan awal tidak secepat jalur korporat formal.",
  },
  {
    key: "meaning",
    pointsKey: "meaningPoints",
    titleId: "Makna & Dampak Sosial",
    englishTerm: "Meaning",
    descriptionId:
      "Seberapa besar kamu memprioritaskan pekerjaan yang terasa berguna bagi orang lain, lingkungan, pendidikan, kesehatan, atau nilai pribadi yang kamu yakini.",
    examplesId:
      "Contoh: energi terbarukan, layanan kesehatan, pendidikan, lingkungan, atau pekerjaan komunitas yang dampaknya nyata.",
    tradeOffId:
      "Konsekuensinya: beberapa bidang yang bermakna tinggi membutuhkan kesabaran dan kenaikan gaji awal bisa lebih bertahap.",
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

export const ACADEMIC_CLUSTER_ITEMS: readonly MultipleChoiceQuestion<
  keyof AcademicClusters
>[] = [
  {
    key: "math",
    titleId: "Matematika & Logika",
    promptId: "Saat berhadapan dengan soal hitungan, tabel angka, atau statistika, pengalamanmu biasanya seperti apa?",
    options: [
      { id: "mth-1", score: 25, labelId: "Masih sering kesulitan dan butuh banyak bimbingan untuk memahami langkah hitungannya." },
      { id: "mth-2", score: 50, labelId: "Bisa mengikuti hitungan dasar sehari-hari, namun mulai bingung saat rumus jadi bertingkat." },
      { id: "mth-3", score: 75, labelId: "Cukup lancar membaca pola angka, tabel, atau soal logika setelah diberi contoh." },
      { id: "mth-4", score: 100, labelId: "Sangat terbiasa memecahkan persoalan angka dan logika secara mandiri maupun membantu teman." },
    ],
  },
  {
    key: "science",
    titleId: "Sains & Analisis Alam",
    promptId: "Bagaimana kenyamananmu saat mempelajari fisika, kimia, biologi, atau pengamatan di laboratorium/lapangan?",
    options: [
      { id: "sci-1", score: 25, labelId: "Masih merasa materi sains cukup berat dan belum terbiasa menarik kesimpulan dari pengamatan." },
      { id: "sci-2", score: 50, labelId: "Paham konsep umum jika dijelaskan sederhana, tapi masih ragu saat analisis sebab-akibat." },
      { id: "sci-3", score: 75, labelId: "Cukup nyaman melakukan percobaan, mencatat hasil, dan menghubungkan teori dengan fakta nyata." },
      { id: "sci-4", score: 100, labelId: "Sangat percaya diri menganalisis fenomena alam, data eksperimen, atau proyek ilmiah." },
    ],
  },
  {
    key: "language",
    titleId: "Bahasa & Komunikasi",
    promptId: "Ketika harus membaca teks panjang, menulis laporan, atau menyampaikan ide di depan orang lain?",
    options: [
      { id: "lng-1", score: 25, labelId: "Masih butuh waktu lama untuk merangkai kalimat atau menjelaskan ide secara runtut." },
      { id: "lng-2", score: 50, labelId: "Mampu menyampaikan inti pesan secara santai, namun masih ragu untuk tulisan atau presentasi formal." },
      { id: "lng-3", score: 75, labelId: "Cukup lancar menyusun rangkuman, menulis rapi, dan mempresentasikan tugas kelompok." },
      { id: "lng-4", score: 100, labelId: "Sangat terbiasa mengolah teks kritis, menulis persuasif, atau tampil menjelaskan topik rumit dengan jelas." },
    ],
  },
  {
    key: "social",
    titleId: "Sosial & Humaniora",
    promptId: "Seberapa akrab kamu dengan topik ekonomi, masyarakat, sejarah, hukum, atau membaca sudut pandang orang lain?",
    options: [
      { id: "soc-1", score: 25, labelId: "Belum banyak tertarik dan masih dasar dalam menganalisis isu sosial maupun ekonomi." },
      { id: "soc-2", score: 50, labelId: "Bisa mengikuti diskusi umum, tetapi belum terbiasa membandingkan beberapa sudut pandang sekaligus." },
      { id: "soc-3", score: 75, labelId: "Cukup peka melihat hubungan antara kebijakan, perilaku masyarakat, dan dampaknya." },
      { id: "soc-4", score: 100, labelId: "Sangat nyaman berdiskusi, memetakan konflik atau peluang sosial, serta menyusun argumen yang kuat." },
    ],
  },
  {
    key: "technical",
    titleId: "Teknis & Praktik Terapan",
    promptId: "Saat memegang perangkat komputer, alat bengkel, instrumen praktik, atau software desain?",
    options: [
      { id: "tec-1", score: 25, labelId: "Baru mencoba sebatas kebutuhan dasar dan masih perlu panduan tiap langkah." },
      { id: "tec-2", score: 50, labelId: "Bisa mengoperasikan alat atau aplikasi umum jika sudah ada tutorial yang jelas." },
      { id: "tec-3", score: 75, labelId: "Cukup cepat mencoba alat baru, mengikuti SOP praktik, dan mencari tahu saat ada gangguan kecil." },
      { id: "tec-4", score: 100, labelId: "Sangat terbiasa merakit, mengutak-atik, atau menyelesaikan masalah teknis secara langsung dan mandiri." },
    ],
  },
];

export const LIKERT_SCALE_OPTIONS = [
  { value: 1, labelId: "Sangat Tidak Sesuai" },
  { value: 2, labelId: "Kurang Sesuai" },
  { value: 3, labelId: "Netral" },
  { value: 4, labelId: "Sesuai" },
  { value: 5, labelId: "Sangat Sesuai" },
] as const;
