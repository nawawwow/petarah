import { Badge } from "@/components/ui/primitives";
import { APP_CONFIG } from "@/lib/config";

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-[60rem] space-y-10 px-4 py-12 sm:px-8">
      <header className="space-y-3">
        <Badge tone="primary">Transparansi Algoritma · v{APP_CONFIG.scoringVersion}</Badge>
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
          Metodologi Weighted MCDA &amp; Sumber Data
        </h1>
        <p className="max-w-[65ch] text-base text-ink-muted">
          Petarah tidak memakai AI kotak hitam untuk mengurutkan jurusan atau
          profesi. Seluruh skor dihitung secara deterministik sehingga hasil
          identik hingga 2 desimal untuk input yang sama.
        </p>
      </header>

      <section className="petarah-card space-y-4 p-6">
        <h2 className="font-display text-xl font-semibold text-ink">
          1. Rumus Utama (Skala 0–100)
        </h2>
        <p className="overflow-x-auto rounded-[10px] border border-border-subtle bg-canvas p-4 font-mono text-sm text-ink">
          S_total = 0.20×RIASEC + 0.20×AbilityTrait + 0.15×ValuesWAM +
          0.20×Market + 0.15×AIResilience + 0.10×Feasibility
        </p>
        <ul className="space-y-2 text-sm text-ink-muted">
          <li>
            <strong className="text-ink">Data gaji lokal kosong?</strong> Bila
            survei gaji Indonesia belum terverifikasi,{" "}
            <span className="font-mono text-xs">local_median_pay_index</span>{" "}
            disimpan sebagai <span className="font-mono text-xs">null</span> dan
            bobot pasar otomatis direnormalisasi (<span className="font-mono text-xs">0.667</span>{" "}
            prospek permintaan + <span className="font-mono text-xs">0.333</span>{" "}
            COL RI) — tidak pernah diisi 0.
          </li>
          <li>
            <strong className="text-ink">Kesiapan (CAAS/CDSE)</strong> sengaja
            berada di luar bobot skor agar tidak menghukum siswa yang masih
            ragu. Skor kesiapan dipakai untuk memandu misi Uji Realitas.
          </li>
        </ul>
      </section>

      <section className="petarah-card space-y-4 p-6">
        <h2 className="font-display text-xl font-semibold text-ink">
          2. Perisai Ketahanan AI (P1–P4 Multiplikatif)
        </h2>
        <p className="text-sm text-ink-muted">
          Setiap perisai manusia aktif mengalikan sisa eksposur tugas (
          <span className="font-mono text-xs">ATE</span>). Bahkan jika keempat
          perisai aktif, faktor minimum tetap{" "}
          <span className="font-mono text-xs">0.252 × ATE</span> — karena itu
          Petarah tidak pernah mengklaim profesi &ldquo;100% aman AI&rdquo;.
        </p>
        <div className="divide-y divide-border-subtle text-sm">
          <div className="flex justify-between py-2.5">
            <span className="font-medium text-ink">P1 · Konteks Interpersonal</span>
            <span className="font-mono text-ink-muted">−25% (×0.75)</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="font-medium text-ink">
              P2 · Akuntabilitas Regulasi / Fidusia
            </span>
            <span className="font-mono text-ink-muted">−30% (×0.70)</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="font-medium text-ink">P3 · Kehadiran Fisik</span>
            <span className="font-mono text-ink-muted">−40% (×0.60)</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="font-medium text-ink">
              P4 · Penanganan Krisis &amp; Anomali
            </span>
            <span className="font-mono text-ink-muted">−20% (×0.80)</span>
          </div>
        </div>
      </section>

      <section className="petarah-card space-y-3 p-6">
        <h2 className="font-display text-xl font-semibold text-ink">
          3. Kuota Anti-Bias Popularitas (2 + 2 + 1)
        </h2>
        <p className="text-sm text-ink-muted">
          Setiap rekomendasi selalu berisi 5 jalur berbeda: 2{" "}
          <span className="font-mono text-xs">PRIMARY_FIT</span>, 2{" "}
          <span className="font-mono text-xs">ADJACENT_PIVOT</span> (irisan
          keterampilan ≥ 40% di rumpun prodi berbeda), dan 1{" "}
          <span className="font-mono text-xs">LONG_TAIL</span> (di luar 10
          jurusan terpopuler nasional). Untuk profil SMK dan Gap-Year, minimal 1
          opsi merupakan jalur vokasi D3/D4.
        </p>
      </section>

      <section className="petarah-card space-y-3 p-6">
        <h2 className="font-display text-xl font-semibold text-ink">
          4. Atribusi &amp; Lisensi Data
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted">
          {APP_CONFIG.attributionText}
        </p>
        <p className="font-mono text-xs text-ink-muted">
          Dataset aktif: {APP_CONFIG.datasetVersion} · Aturan masuk: SNPMB{" "}
          {APP_CONFIG.admissionRulesYear}
        </p>
      </section>
    </div>
  );
}
