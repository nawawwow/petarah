"use client";

import { useParams, useRouter } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { Badge } from "@/components/ui/primitives";
import {
  ACADEMIC_CLUSTER_ITEMS,
  BIG_FIVE_ITEMS,
  LIKERT_SCALE_OPTIONS,
  READINESS_ITEMS,
  RIASEC_ITEMS,
  WORK_VALUES_ITEMS,
} from "@/features/assessment/items";

type LayerKey =
  | "riasec"
  | "bigfive"
  | "values_wam"
  | "adaptability"
  | "academics";

const LAYER_ORDER: readonly LayerKey[] = [
  "riasec",
  "bigfive",
  "values_wam",
  "adaptability",
  "academics",
];

const LAYER_TITLES: Readonly<Record<LayerKey, string>> = {
  riasec: "1/5 · Minat Vokasional (RIASEC)",
  bigfive: "2/5 · Gaya Kerja & Kepribadian (Big Five)",
  values_wam: "3/5 · Nilai Kerja & Prioritas W-A-M",
  adaptability: "4/5 · Kesiapan Eksplorasi (Di Luar Bobot Skor)",
  academics: "5/5 · Kekuatan Klaster Akademik & Praktik",
};

function AssessmentSessionContent() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();

  const [stepIdx, setStepIdx] = useState(0);
  const currentLayer = LAYER_ORDER[stepIdx];

  const [riasecAnswers, setRiasecAnswers] = useState<Record<string, number>>({});
  const [bigFiveAnswers, setBigFiveAnswers] = useState<Record<string, number>>({});
  const [workValues, setWorkValues] = useState<Record<string, number>>({
    achievement: 4,
    independence: 3,
    recognition: 3,
    relationships: 3,
    support: 4,
    workingConditions: 4,
  });
  const [wam, setWam] = useState({ wealthW: 34, autonomyW: 33, meaningW: 33 });
  const [readinessAnswers, setReadinessAnswers] = useState<Record<string, number>>({});
  const [academics, setAcademics] = useState<Record<string, number>>({
    math: 3,
    science: 3,
    language: 3,
    social: 3,
    technical: 3,
  });

  const lastClickRef = useRef<number | null>(null);
  const durationsRef = useRef<number[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [softWarning, setSoftWarning] = useState<string[] | null>(null);

  const wamTotal = wam.wealthW + wam.autonomyW + wam.meaningW;

  function recordDuration() {
    const now = Date.now();
    if (lastClickRef.current !== null) {
      const delta = Math.min(Math.max(now - lastClickRef.current, 0), 60_000);
      durationsRef.current.push(delta);
    }
    lastClickRef.current = now;
  }

  function normalizeWam() {
    const sum = wam.wealthW + wam.autonomyW + wam.meaningW;
    if (sum === 0) {
      setWam({ wealthW: 34, autonomyW: 33, meaningW: 33 });
      return;
    }
    const w = Math.round((wam.wealthW / sum) * 100);
    const a = Math.round((wam.autonomyW / sum) * 100);
    const m = Math.max(0, 100 - w - a);
    setWam({ wealthW: w, autonomyW: a, meaningW: m });
  }

  function currentPayload(): Record<string, unknown> {
    if (currentLayer === "riasec") return riasecAnswers;
    if (currentLayer === "bigfive") return bigFiveAnswers;
    if (currentLayer === "values_wam") {
      return { workValues, wamWeights: wam };
    }
    if (currentLayer === "adaptability") return readinessAnswers;
    return academics;
  }

  function isLayerReady(): boolean {
    if (currentLayer === "riasec") {
      return RIASEC_ITEMS.every((i) => typeof riasecAnswers[i.id] === "number");
    }
    if (currentLayer === "bigfive") {
      return BIG_FIVE_ITEMS.every((i) => typeof bigFiveAnswers[i.id] === "number");
    }
    if (currentLayer === "values_wam") {
      return wamTotal === 100;
    }
    if (currentLayer === "adaptability") {
      return READINESS_ITEMS.every(
        (i) => typeof readinessAnswers[i.id] === "number",
      );
    }
    return ACADEMIC_CLUSTER_ITEMS.every(
      (i) => typeof academics[i.key] === "number",
    );
  }

  async function saveAndAdvance(acknowledgeLowConfidence = false) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/v1/assessments/sessions/${sessionId}/layers/${currentLayer}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: currentPayload(),
            item_durations_ms: durationsRef.current,
            acknowledge_low_confidence: acknowledgeLowConfidence,
          }),
        },
      );
      const data = (await res.json()) as {
        needs_confirmation?: boolean;
        detected_flags?: string[];
        detail?: string;
      };
      if (!res.ok) {
        setError(data.detail ?? "Gagal menyimpan jawaban. Silakan coba lagi.");
        return;
      }

      if (data.needs_confirmation && !acknowledgeLowConfidence) {
        setSoftWarning(data.detected_flags ?? ["LOW_VARIANCE"]);
        return;
      }

      setSoftWarning(null);
      durationsRef.current = [];
      lastClickRef.current = Date.now();

      if (stepIdx < LAYER_ORDER.length - 1) {
        setStepIdx((prev) => prev + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const computeRes = await fetch("/api/v1/recommendations/compute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessment_session_id: sessionId,
          scoring_version: "2.0.0",
        }),
      });
      const computeData = (await computeRes.json()) as { detail?: string };
      if (!computeRes.ok) {
        setError(
          computeData.detail ??
            "Gagal menghitung rekomendasi. Pastikan profil SNPMB 2027 sudah tersimpan.",
        );
        return;
      }
      router.push(`/results/${sessionId}`);
    } catch {
      setError("Koneksi terganggu. Jawabanmu di layar tetap aman.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="primary">{LAYER_TITLES[currentLayer]}</Badge>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            Langkah {stepIdx + 1} dari 5
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-border-subtle">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${((stepIdx + 1) / 5) * 100}%` }}
          />
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-[10px] border border-danger bg-danger-soft p-3 text-sm text-danger"
        >
          {error}
        </div>
      ) : null}

      {softWarning ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
        >
          <div className="petarah-card max-w-md w-full space-y-4 border-accent-warm p-5">
            <h2 className="font-display text-lg font-semibold text-ink">
              Jawaban terlihat seragam atau terlalu cepat
            </h2>
            <p className="text-sm text-ink-muted">
              Kami mendeteksi catatan kualitas{" "}
              <span className="font-mono text-xs text-ink">
                {softWarning.join(", ")}
              </span>
              . Mau tinjau sebentar agar hasilmu lebih akurat, atau lanjut dengan
              catatan <strong>Keyakinan Profil: Rendah</strong>?
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  durationsRef.current = [];
                  lastClickRef.current = null;
                  setSoftWarning(null);
                }}
                className="petarah-btn-primary"
              >
                Perbaiki Jawaban
              </button>
              <button
                type="button"
                onClick={() => saveAndAdvance(true)}
                className="petarah-btn-secondary"
              >
                Lanjut dengan Catatan Keyakinan Rendah
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="petarah-card space-y-6 p-6">
        {(currentLayer === "riasec" ||
          currentLayer === "bigfive" ||
          currentLayer === "adaptability") && (
          <div className="divide-y divide-border-subtle">
            {(currentLayer === "riasec"
              ? RIASEC_ITEMS
              : currentLayer === "bigfive"
                ? BIG_FIVE_ITEMS
                : READINESS_ITEMS
            ).map((item, idx) => {
              const selected =
                currentLayer === "riasec"
                  ? riasecAnswers[item.id]
                  : currentLayer === "bigfive"
                    ? bigFiveAnswers[item.id]
                    : readinessAnswers[item.id];
              return (
                <fieldset key={item.id} className="py-5 first:pt-0 last:pb-0">
                  <legend className="text-sm font-medium text-ink">
                    <span className="mr-2 font-mono text-xs text-ink-muted tabular-nums">
                      {idx + 1}.
                    </span>
                    {item.textId}
                  </legend>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {LIKERT_SCALE_OPTIONS.map((opt) => {
                      const active = selected === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            recordDuration();
                            if (currentLayer === "riasec") {
                              setRiasecAnswers((p) => ({
                                ...p,
                                [item.id]: opt.value,
                              }));
                            } else if (currentLayer === "bigfive") {
                              setBigFiveAnswers((p) => ({
                                ...p,
                                [item.id]: opt.value,
                              }));
                            } else {
                              setReadinessAnswers((p) => ({
                                ...p,
                                [item.id]: opt.value,
                              }));
                            }
                          }}
                          className={`min-h-[44px] rounded-[10px] border px-2 py-2 text-center text-xs font-medium transition ${
                            active
                              ? "border-primary bg-primary text-on-primary"
                              : "border-border-strong bg-surface text-ink hover:bg-canvas"
                          }`}
                          title={opt.labelId}
                        >
                          <span className="font-mono text-sm tabular-nums">
                            {opt.value}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1 flex justify-between text-[11px] text-ink-muted">
                    <span>Sangat Tidak Sesuai</span>
                    <span>Sangat Sesuai</span>
                  </div>
                </fieldset>
              );
            })}
          </div>
        )}

        {currentLayer === "values_wam" && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                Seberapa penting 6 nilai kerja ini? (1–5)
              </h2>
              <div className="divide-y divide-border-subtle">
                {WORK_VALUES_ITEMS.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.labelId}</p>
                      <p className="text-xs text-ink-muted">{item.descriptionId}</p>
                    </div>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() =>
                            setWorkValues((p) => ({ ...p, [item.key]: val }))
                          }
                          className={`h-11 w-11 rounded-[10px] border font-mono text-sm font-medium ${
                            workValues[item.key] === val
                              ? "border-primary bg-primary text-on-primary"
                              : "border-border-strong bg-surface text-ink"
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-border-subtle pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Kompromi Tujuan: Wealth–Autonomy–Meaning
                </h2>
                <span
                  className={`font-mono text-sm font-semibold tabular-nums ${
                    wamTotal === 100 ? "text-success" : "text-danger"
                  }`}
                >
                  Total: {wamTotal}% / 100%
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Total bobot wajib tepat 100%. Kamu tetap bisa menyimulasikan
                perubahannya nanti di Mode Simulasi tanpa menimpa jawaban ini.
              </p>

              {(
                [
                  ["wealthW", "Wealth — Penghasilan & Kapital Karier"],
                  ["autonomyW", "Autonomy — Kebebasan Cara & Waktu Kerja"],
                  ["meaningW", "Meaning — Dampak & Makna Sosial"],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor={key} className="font-medium text-ink">
                      {label}
                    </label>
                    <span className="font-mono text-ink tabular-nums">
                      {wam[key]}%
                    </span>
                  </div>
                  <input
                    id={key}
                    type="range"
                    min={0}
                    max={100}
                    value={wam[key]}
                    onChange={(e) =>
                      setWam((p) => ({ ...p, [key]: Number(e.target.value) }))
                    }
                    className="h-3 w-full cursor-pointer accent-primary"
                  />
                </div>
              ))}

              {wamTotal !== 100 ? (
                <button
                  type="button"
                  onClick={normalizeWam}
                  className="petarah-btn-secondary"
                >
                  Normalkan ke 100%
                </button>
              ) : null}
            </div>
          </div>
        )}

        {currentLayer === "academics" && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-ink">
              Penilaian diri kekuatan akademik &amp; praktik (1–5)
            </h2>
            <div className="divide-y divide-border-subtle">
              {ACADEMIC_CLUSTER_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.labelId}</p>
                    <p className="text-xs text-ink-muted">{item.examplesId}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          setAcademics((p) => ({ ...p, [item.key]: val }))
                        }
                        className={`h-11 w-11 rounded-[10px] border font-mono text-sm font-medium ${
                          academics[item.key] === val
                            ? "border-primary bg-primary text-on-primary"
                            : "border-border-strong bg-surface text-ink"
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
          <button
            type="button"
            disabled={stepIdx === 0 || loading}
            onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
            className="petarah-btn-secondary"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            disabled={!isLayerReady() || loading}
            onClick={() => saveAndAdvance(false)}
            className="petarah-btn-primary"
          >
            {loading
              ? "Menyimpan..."
              : stepIdx === LAYER_ORDER.length - 1
                ? "Hitung 5 Jalur Rekomendasi"
                : "Simpan & Lanjut"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AssessmentSessionPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 sm:px-8">
          <div className="h-6 w-48 animate-pulse rounded bg-border-subtle" />
          <div className="h-72 w-full animate-pulse rounded-[14px] bg-border-subtle" />
        </div>
      }
    >
      <AssessmentSessionContent />
    </Suspense>
  );
}
