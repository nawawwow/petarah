"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Bookmark, Download, Lock, SlidersHorizontal } from "lucide-react";
import { Badge, ScoreBar } from "@/components/ui/primitives";
import { formatIdr } from "@/lib/config";

interface PortfolioItemDto {
  item_id: string;
  rank: number;
  slot_type: "PRIMARY_FIT" | "ADJACENT_PIVOT" | "LONG_TAIL";
  is_unlocked: boolean;
  is_saved: boolean;
  portfolio_note: string | null;
  hidden_by_objection?: boolean;
  total_score?: number;
  breakdown?: {
    riasec: number;
    abilityTrait: number;
    valuesWam: number;
    market: number;
    aiResilience: number;
    feasibility: number;
  };
  occupation?: {
    title_id: string;
    kbji_code: string | null;
    onet_soc_code: string | null;
    ai_band_label_id: string;
    shields: Record<string, boolean>;
    col_ri_critical: boolean;
  };
  study_program?: {
    name_id?: string;
    degree_level: string;
    typical_tuition_band?: string;
    is_top10_popular_national: boolean;
  };
  market_data_status?: string;
  sources?: string[];
  data_updated_at?: string;
}

interface PortfolioDto {
  set_id: string;
  scoring_version: string;
  dataset_version: string;
  is_hidden: boolean;
  is_paid: boolean;
  confidence_level: "HIGH" | "LOW";
  quality_flags: string[];
  items: PortfolioItemDto[];
}

const SLOT_BADGE: Readonly<
  Record<
    PortfolioItemDto["slot_type"],
    { label: string; tone: "primary" | "info" | "warm" }
  >
> = {
  PRIMARY_FIT: { label: "PRIMARY_FIT · Utama", tone: "primary" },
  ADJACENT_PIVOT: { label: "ADJACENT_PIVOT · Alternatif", tone: "info" },
  LONG_TAIL: { label: "LONG_TAIL · Anti-Bias", tone: "warm" },
};

const SHIELD_LABELS: Readonly<Record<string, string>> = {
  P1: "P1 Interpersonal",
  P2: "P2 Akuntabilitas",
  P3: "P3 Kehadiran Fisik",
  P4: "P4 Krisis/Anomali",
};

function ResultsContent() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [data, setData] = useState<PortfolioDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [unlockBusy, setUnlockBusy] = useState(false);

  const [simWam, setSimWam] = useState({ wealth: 40, autonomy: 30, meaning: 30 });
  const [simResults, setSimResults] = useState<
    Array<{ rank: number; program_name_id: string; occupation_title_id: string; total_score: number }> | null
  >(null);

  const refreshPortfolio = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/recommendations/${sessionId}`);
      const json = (await res.json()) as PortfolioDto & { detail?: string };
      if (!res.ok) {
        setError(json.detail ?? "Gagal memuat hasil rekomendasi.");
        return;
      }
      setError(null);
      setData(json);
    } catch {
      setError("Koneksi terganggu. Silakan muat ulang.");
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/v1/recommendations/${sessionId}`)
      .then(async (res) => {
        const json = (await res.json()) as PortfolioDto & { detail?: string };
        if (cancelled) return;
        if (!res.ok) {
          setError(json.detail ?? "Gagal memuat hasil rekomendasi.");
        } else {
          setError(null);
          setData(json);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Koneksi terganggu. Silakan muat ulang.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  async function toggleSave(item: PortfolioItemDto) {
    setActionError(null);
    try {
      const res = await fetch(
        `/api/v1/recommendations/${sessionId}/items/${item.item_id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_saved: !item.is_saved }),
        },
      );
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { detail?: string };
        setActionError(json.detail ?? "Gagal menyimpan status jalur.");
        return;
      }
      await refreshPortfolio();
    } catch {
      setActionError("Koneksi terganggu saat menyimpan jalur.");
    }
  }

  async function mockUnlockCheckout() {
    setUnlockBusy(true);
    setActionError(null);
    try {
      const orderRes = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, payment_method: "QRIS" }),
      });
      const orderData = (await orderRes.json()) as {
        provider_ref?: string;
        detail?: string;
      };
      if (!orderRes.ok || !orderData.provider_ref) {
        setActionError(orderData.detail ?? "Gagal membuat pesanan checkout.");
        return;
      }

      // Local dev mock webhook settlement
      const hookRes = await fetch("/api/v1/payments/webhook/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider_ref: orderData.provider_ref,
          status: "PAID",
        }),
      });
      if (!hookRes.ok) {
        const hookErr = (await hookRes.json()) as { detail?: string };
        setActionError(hookErr.detail ?? "Verifikasi webhook pembayaran gagal.");
        return;
      }
      await refreshPortfolio();
    } catch {
      setActionError("Gagal memproses checkout simulasi.");
    } finally {
      setUnlockBusy(false);
    }
  }

  async function runSimulation() {
    if (simWam.wealth + simWam.autonomy + simWam.meaning !== 100) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/v1/recommendations/${sessionId}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wealth_w: simWam.wealth,
          autonomy_w: simWam.autonomy,
          meaning_w: simWam.meaning,
        }),
      });
      const json = (await res.json()) as {
        detail?: string;
        items?: Array<{
          rank: number;
          program_name_id: string;
          occupation_title_id: string;
          total_score: number;
        }>;
      };
      if (!res.ok || !json.items) {
        setActionError(json.detail ?? "Gagal menjalankan simulasi What-If.");
        return;
      }
      setSimResults(json.items);
    } catch {
      setActionError("Koneksi terganggu saat menjalankan simulasi.");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-12 sm:px-8">
        <div className="h-8 w-64 animate-pulse rounded bg-border-subtle" />
        <div className="h-56 w-full animate-pulse rounded-[14px] bg-border-subtle" />
        <div className="h-56 w-full animate-pulse rounded-[14px] bg-border-subtle" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-8">
        <div className="petarah-card space-y-4 p-6">
          <Badge tone="danger">Tidak Dapat Memuat Hasil</Badge>
          <p className="text-sm text-ink-muted">{error}</p>
          <Link href="/onboarding/pathway" className="petarah-btn-primary">
            Kembali ke Profil Jalur
          </Link>
        </div>
      </div>
    );
  }

  const simSum = simWam.wealth + simWam.autonomy + simWam.meaning;

  return (
    <div className="mx-auto max-w-[75rem] space-y-8 px-4 py-10 sm:px-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">Portofolio 5 Jalur</Badge>
            <Badge tone={data.confidence_level === "HIGH" ? "success" : "warm"}>
              Keyakinan Profil:{" "}
              {data.confidence_level === "HIGH" ? "Tinggi" : "Rendah"}
            </Badge>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              v{data.scoring_version} · {data.dataset_version}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Peta Jalur Kuliah &amp; Vokasi Kamu
          </h1>
          {data.confidence_level === "LOW" ? (
            <p className="text-sm text-accent-warm">
              Keyakinan Profil: Rendah — Disarankan ulangi saat fokus (flag:{" "}
              <span className="font-mono text-xs">
                {data.quality_flags.join(", ")}
              </span>
              ).
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/reality-test" className="petarah-btn-secondary">
            Buka Uji Realitas
          </Link>
          {data.is_paid ? (
            <a
              href={`/api/v1/reports/${sessionId}/pdf`}
              className="petarah-btn-primary"
            >
              <Download className="h-4 w-4" />
              Unduh PDF Ringkasan
            </a>
          ) : (
            <button
              type="button"
              onClick={mockUnlockCheckout}
              disabled={unlockBusy}
              className="petarah-btn-primary"
            >
              {unlockBusy
                ? "Memproses..."
                : `Buka 5 Jalur — ${formatIdr(49_000)}`}
            </button>
          )}
        </div>
      </header>

      {actionError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-danger bg-danger-soft p-3 text-sm text-danger"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="rounded-[6px] border border-danger px-2.5 py-1 text-xs font-semibold hover:bg-surface"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {data.is_hidden ? (
        <div className="petarah-card space-y-2 p-6">
          <Badge tone="info">Skor Otomatis Disembunyikan</Badge>
          <p className="text-sm text-ink-muted">
            Skor otomatis disembunyikan sesuai permintaan keberatan pemrofilan
            otomatis Anda. Anda tetap dapat membaca rumus terbuka di{" "}
            <Link href="/methodology" className="text-primary underline">
              Metodologi
            </Link>
            .
          </p>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {data.items.map((item) => {
            const slotMeta = SLOT_BADGE[item.slot_type];
            if (data.is_hidden || item.hidden_by_objection) {
              return (
                <div key={item.item_id} className="petarah-card space-y-2 p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">
                      #{item.rank} · {slotMeta.label}
                    </Badge>
                    <Badge tone="info">Disembunyikan</Badge>
                  </div>
                  <p className="text-sm text-ink-muted">
                    Skor otomatis disembunyikan sesuai permintaan keberatan
                    pemrofilan otomatis Anda. Anda tetap dapat membaca rumus
                    terbuka di{" "}
                    <Link
                      href="/methodology"
                      className="font-semibold text-primary underline"
                    >
                      Metodologi
                    </Link>
                    .
                  </p>
                </div>
              );
            }
            if (!item.is_unlocked || !item.occupation || !item.breakdown) {
              return (
                <div
                  key={item.item_id}
                  className="petarah-card flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={slotMeta.tone}>
                        #{item.rank} · {slotMeta.label}
                      </Badge>
                      {item.study_program ? (
                        <span className="font-mono text-xs text-ink-muted">
                          {item.study_program.degree_level}
                        </span>
                      ) : null}
                    </div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Lock className="h-4 w-4 text-ink-muted" />
                      Kartu terkunci pada paket Gratis
                    </p>
                    <p className="text-xs text-ink-muted">
                      Sekali bayar {formatIdr(49_000)} — tanpa langganan — untuk
                      membuka rincian skor, perisai P1–P4, simulasi What-If, dan
                      PDF keluarga.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={mockUnlockCheckout}
                    disabled={unlockBusy}
                    className="petarah-btn-primary shrink-0"
                  >
                    Buka Semua Jalur
                  </button>
                </div>
              );
            }

            const activeShields = Object.entries(item.occupation.shields)
              .filter(([, on]) => on)
              .map(([code]) => SHIELD_LABELS[code] ?? code);

            return (
              <article key={item.item_id} className="petarah-card space-y-5 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={slotMeta.tone}>
                        #{item.rank} · {slotMeta.label}
                      </Badge>
                      <span className="rounded-[6px] border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-xs text-ink">
                        {item.study_program?.degree_level}
                      </span>
                      {item.portfolio_note === "BEST_AVAILABLE_EXPLORATION" ? (
                        <Badge tone="neutral">Eksplorasi Terbaik (&lt; 60)</Badge>
                      ) : null}
                    </div>
                    <h2 className="font-display text-xl font-bold text-ink">
                      {item.study_program?.name_id}
                    </h2>
                    <p className="text-sm text-ink-muted">
                      → {item.occupation.title_id}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-ink-muted">Skor Total</p>
                      <p className="font-mono text-2xl font-medium text-primary tabular-nums">
                        {item.total_score?.toFixed(2)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSave(item)}
                      aria-label={item.is_saved ? "Hapus dari tersimpan" : "Simpan jalur"}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-[10px] border ${
                        item.is_saved
                          ? "border-primary bg-primary-soft text-primary-hover"
                          : "border-border-strong bg-surface text-ink"
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={item.is_saved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2">
                  <ScoreBar label="Minat RIASEC (20%)" value={item.breakdown.riasec} />
                  <ScoreBar label="Kepribadian & Akademik (20%)" value={item.breakdown.abilityTrait} />
                  <ScoreBar label="Nilai & W-A-M (15%)" value={item.breakdown.valuesWam} tone="info" />
                  <ScoreBar label="Pasar Kerja (20%)" value={item.breakdown.market} tone="info" />
                  <ScoreBar label="Ketahanan AI P1–P4 (15%)" value={item.breakdown.aiResilience} tone="warm" />
                  <ScoreBar label="Kelayakan Masuk & Biaya (10%)" value={item.breakdown.feasibility} />
                </div>

                <div className="space-y-2 border-t border-border-subtle pt-4 text-xs">
                  <p className="font-medium text-ink">
                    Ketahanan AI: {item.occupation.ai_band_label_id}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeShields.length > 0 ? (
                      activeShields.map((label) => (
                        <span
                          key={label}
                          className="rounded-[6px] border border-border-subtle bg-canvas px-2 py-1 font-mono text-[11px] text-ink"
                        >
                          {label}
                        </span>
                      ))
                    ) : (
                      <span className="text-ink-muted">Tidak ada perisai aktif</span>
                    )}
                  </div>
                  {item.market_data_status === "PARTIAL_NO_LOCAL_PAY" ? (
                    <p className="text-accent-warm">
                      Data Gaji Lokal Belum Tersedia — Referensi Tren Permintaan
                      Global/COL.
                    </p>
                  ) : null}
                  <p className="text-ink-muted">
                    Sumber: {item.sources?.join(" · ")} · Pembaruan:{" "}
                    <span className="font-mono">{item.data_updated_at}</span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Sidebar: Non-destructive What-If W-A-M Simulator */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="petarah-card space-y-4 p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <h2 className="font-display text-lg font-semibold text-ink">
                  Simulasi What-If
                </h2>
              </div>
              <Badge tone="info">Mode Simulasi</Badge>
            </div>
            <p className="text-xs text-ink-muted">
              Ubah prioritas Wealth–Autonomy–Meaning untuk melihat pergeseran
              urutan tanpa menimpa jawaban aslimu.
            </p>

            {(
              [
                ["wealth", "Wealth"],
                ["autonomy", "Autonomy"],
                ["meaning", "Meaning"],
              ] as const
            ).map(([k, lbl]) => (
              <div key={k} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-ink">{lbl}</span>
                  <span className="font-mono text-ink tabular-nums">{simWam[k]}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  disabled={!data.is_paid || data.is_hidden}
                  value={simWam[k]}
                  onChange={(e) =>
                    setSimWam((p) => ({ ...p, [k]: Number(e.target.value) }))
                  }
                  className="h-2.5 w-full accent-primary disabled:opacity-40"
                />
              </div>
            ))}

            <p
              className={`font-mono text-xs tabular-nums ${
                simSum === 100 ? "text-success" : "text-danger"
              }`}
            >
              Total: {simSum}% / 100%
            </p>

            {data.is_hidden ? (
              <p className="rounded-[10px] border border-border-subtle bg-canvas p-3 text-xs text-ink-muted">
                Simulasi otomatis dinonaktifkan karena skor otomatis sedang
                disembunyikan sesuai permintaan keberatan Anda.
              </p>
            ) : data.is_paid ? (
              <button
                type="button"
                disabled={simSum !== 100}
                onClick={runSimulation}
                className="petarah-btn-secondary w-full"
              >
                Jalankan Simulasi
              </button>
            ) : (
              <button
                type="button"
                disabled={unlockBusy}
                onClick={mockUnlockCheckout}
                className="petarah-btn-primary w-full"
              >
                Buka Simulasi ({formatIdr(49_000)})
              </button>
            )}

            {simResults ? (
              <div className="space-y-2 border-t border-border-subtle pt-4">
                <p className="text-xs font-semibold text-ink">Hasil Simulasi:</p>
                {simResults.map((row) => (
                  <div
                    key={`${row.rank}-${row.program_name_id}`}
                    className="flex justify-between gap-2 text-xs"
                  >
                    <span className="text-ink-muted">
                      #{row.rank} {row.program_name_id}
                    </span>
                    <span className="font-mono text-ink tabular-nums">
                      {row.total_score.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-12 sm:px-8">
          <div className="h-8 w-64 animate-pulse rounded bg-border-subtle" />
          <div className="h-56 w-full animate-pulse rounded-[14px] bg-border-subtle" />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
