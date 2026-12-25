import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { Badge, ScoreBar } from "@/components/ui/primitives";
import { APP_CONFIG, formatIdr, getUnlockPriceIdr } from "@/lib/config";

export default function HomePage() {
  const unlockPrice = formatIdr(getUnlockPriceIdr());

  return (
    <div className="mx-auto max-w-[75rem] px-4 sm:px-8">
      {/* Asymmetric Editorial Hero */}
      <section className="grid items-center gap-10 py-14 md:grid-cols-12 md:py-20">
        <div className="space-y-6 md:col-span-7">
          <Badge tone="primary">Khusus usia 18–20 · Gap-Year &amp; Vokasi</Badge>
          <h1 className="font-display text-4xl font-bold leading-[1.12] text-ink sm:text-5xl">
            Peta jurusan berbasis{" "}
            <span className="text-primary">bukti, bukan tebakan.</span>
          </h1>
          <p className="max-w-[58ch] text-base leading-relaxed text-ink-muted sm:text-lg">
            Jeda <em className="not-italic font-medium text-ink">gap-year</em>{" "}
            bukan kegagalan, melainkan jeda strategis. Petarah mengukur 5 lapisan
            dirimu dengan skor terbuka{" "}
            <span className="font-mono text-sm text-ink">Weighted MCDA</span>,
            memvalidasi aturan resmi{" "}
            <span className="font-mono text-sm text-ink">SNPMB 2027</span>, dan
            menyiapkan 5 jalur kuliah serta vokasi{" "}
            <span className="font-mono text-sm text-ink">D3/D4</span> — tanpa
            sponsor kampus.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/register" className="petarah-btn-primary">
              Cek Kelayakan SNPMB 2027
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/methodology" className="petarah-btn-secondary">
              Baca Rumus &amp; Sumber Data
            </Link>
          </div>
          <p className="text-xs text-ink-muted">
            Gratis untuk cek kelayakan, ringkasan minat, dan 1 jalur utama.
            Buka seluruh 5 jalur sekali bayar {unlockPrice} tanpa langganan.
          </p>
        </div>

        {/* Cartographic Sample Card (transparent mock preview clearly labeled) */}
        <div className="md:col-span-5">
          <div className="petarah-card space-y-5 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge tone="primary">Contoh Kartu · PRIMARY_FIT</Badge>
                <h2 className="mt-2 font-display text-lg font-semibold text-ink">
                  D4 Rekayasa Keamanan Siber
                </h2>
                <p className="text-sm text-ink-muted">
                  → Spesialis Keamanan Informasi
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-muted">Skor</p>
                <p className="font-mono text-2xl font-medium text-primary tabular-nums">
                  82.45
                </p>
              </div>
            </div>

            <div className="space-y-3 border-t border-border-subtle pt-4">
              <ScoreBar label="Minat (RIASEC · 20%)" value={88} tone="primary" />
              <ScoreBar label="Kepribadian &amp; Akademik (20%)" value={82} tone="primary" />
              <ScoreBar label="Nilai &amp; W-A-M (15%)" value={79} tone="info" />
              <ScoreBar label="Pasar Kerja &amp; COL RI (20%)" value={84} tone="info" />
              <ScoreBar label="Ketahanan AI P1–P4 (15%)" value={66.4} tone="warm" />
              <ScoreBar label="Kelayakan Masuk &amp; Biaya (10%)" value={95} tone="primary" />
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
              <span className="rounded-[6px] border border-border-subtle bg-canvas px-2 py-1 font-mono text-[11px] font-medium text-ink">
                P2 Akuntabilitas
              </span>
              <span className="rounded-[6px] border border-border-subtle bg-canvas px-2 py-1 font-mono text-[11px] font-medium text-ink">
                P4 Krisis/Anomali
              </span>
            </div>
            <p className="text-[11px] text-ink-muted">
              Band ilustrasi: Risiko Otomasi Rendah–Moderat · Sumber: O*NET /
              ESCO (CC BY 4.0) &amp; COL RI.
            </p>
          </div>
        </div>
      </section>

      {/* Why Petarah — 2-column Asymmetric Ledger */}
      <section className="grid gap-10 border-t border-border-subtle py-14 md:grid-cols-12">
        <div className="space-y-3 md:col-span-4">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
            Bukti, bukan hype
          </p>
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Mengapa berhenti menebak lewat chatbot AI?
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Data <strong className="text-ink">BPS Sakernas Agustus 2025</strong>{" "}
            mencatat TPT tertinggi pada lulusan SMK (8,63%), SMA (6,88%), dan
            Universitas (5,39%) dibanding rata-rata nasional (4,85%). Sementara{" "}
            <strong className="text-ink">
              WEF Future of Jobs Report 2027
            </strong>{" "}
            memproyeksikan 40% keterampilan inti bergeser dalam 5 tahun.
          </p>
        </div>

        <div className="space-y-6 md:col-span-8">
          <div className="flex gap-4 border-t border-border-subtle pt-5 md:border-t-0 md:pt-0">
            <Compass className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">
                1. Transparan &amp; Dapat Diaudit
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Skor dihitung deterministik dengan rumus terbuka — hasil selalu
                identik hingga 2 desimal. Tidak ada LLM kotak hitam, tidak ada
                iklan <em className="not-italic font-medium">pay-to-rank</em>{" "}
                dari kampus.
              </p>
            </div>
          </div>

          <div className="flex gap-4 border-t border-border-subtle pt-5">
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">
                2. Realistis untuk Aturan Indonesia 2027
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Memvalidasi batas tahun lulus{" "}
                <span className="font-mono text-xs text-ink">2025/2026</span>,
                riwayat kelulusan SNBP, dan batas usia Paket C (≤ 25 tahun per 1
                Juli). Jalur{" "}
                <span className="font-mono text-xs text-ink">D3/D4</span>{" "}
                Politeknik ditempatkan setara dengan S1.
              </p>
            </div>
          </div>

          <div className="flex gap-4 border-t border-border-subtle pt-5">
            <SlidersHorizontal className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">
                3. Portofolio 5 Jalur + Uji Realitas Nyata
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Selalu menghasilkan <strong>2 Jalur Utama</strong>,{" "}
                <strong>2 Alternatif Terkait</strong>, dan{" "}
                <strong>1 Eksplorasi Anti-Bias</strong> (di luar 10 jurusan
                terpopuler), lengkap dengan simulasi{" "}
                <span className="font-mono text-xs text-ink">What-If</span>{" "}
                (Wealth–Autonomy–Meaning) dan PDF ringkas ≤ 4 halaman A4 untuk
                diskusi keluarga.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pricing Strip */}
      <section className="my-10 rounded-[14px] border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
          <div className="space-y-2 md:col-span-8">
            <Badge tone="neutral">Harga Transparan · Sekali Bayar</Badge>
            <h2 className="font-display text-2xl font-bold text-ink">
              Tidak ada langganan tersembunyi atau hitungan mundur palsu.
            </h2>
            <ul className="mt-3 grid gap-2 text-sm text-ink-muted sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                Gratis: Cek SNPMB 2027 &amp; 1 jalur utama
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                {unlockPrice}: Seluruh 5 jalur &amp; rincian P1–P4
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                Simulasi What-If &amp; misi Uji Realitas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                PDF Ringkasan keluarga (≤ 4 halaman A4)
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-2 md:col-span-4 md:items-end">
            <p className="font-mono text-3xl font-medium text-ink tabular-nums">
              {unlockPrice}
            </p>
            <p className="text-xs text-ink-muted">per siklus asesmen · QRIS / VA</p>
            <Link href="/register" className="petarah-btn-primary mt-2 w-full md:w-auto">
              Mulai Asesmen (18+)
            </Link>
          </div>
        </div>
        <p className="mt-6 border-t border-border-subtle pt-4 text-xs text-ink-muted">
          {APP_CONFIG.nonClinicalDisclaimerId}
        </p>
      </section>
    </div>
  );
}
