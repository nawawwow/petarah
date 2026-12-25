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
  WAM_DIMENSIONS,
  WORK_VALUES_ITEMS,
  type MultipleChoiceQuestion,
} from "@/features/assessment/items";

type LayerKey =
  | "riasec"
  | "bigfive"
  | "work_values"
  | "wam"
  | "adaptability"
  | "academics";

const LAYER_ORDER: readonly LayerKey[] = [
  "riasec",
  "bigfive",
  "work_values",
  "wam",
  "adaptability",
  "academics",
];

const LAYER_TITLES: Readonly<Record<LayerKey, string>> = {
  riasec: "1/6 · Minat Vokasional (RIASEC)",
  bigfive: "2/6 · Gaya Kerja & Kepribadian (Big Five)",
  work_values: "3/6 · Nilai Kerja",
  wam: "4/6 · Prioritas Tujuan Karier (W-A-M)",
  adaptability: "5/6 · Kesiapan Eksplorasi (Di Luar Bobot Skor)",
  academics: "6/6 · Kekuatan Klaster Akademik & Praktik",
};

const WAM_TOTAL_POINTS = 10;

function MultipleChoiceSection<TDimension extends string>({
  heading,
  description,
  questions,
  answers,
  onSelect,
}: {
  heading: string;
  description: string;
  questions: readonly MultipleChoiceQuestion<TDimension>[];
  answers: Record<string, number>;
  onSelect: (key: TDimension, score: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-lg font-semibold text-ink">{heading}</h2>
        <p className="text-sm text-ink-muted">{description}</p>
      </div>
      <div className="divide-y divide-border-subtle">
        {questions.map((question, idx) => {
          const selected = answers[question.key];
          return (
            <fieldset key={question.key} className="py-5 first:pt-2 last:pb-0">
              <legend className="text-sm font-semibold text-ink">
                <span className="mr-2 font-mono text-xs text-ink-muted tabular-nums">
                  {idx + 1}.
                </span>
                {question.titleId}
              </legend>
              <p className="mt-1 text-sm text-ink-muted">{question.promptId}</p>
              <div className="mt-3 grid gap-2">
                {question.options.map((opt) => {
                  const active = selected === opt.score;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSelect(question.key, opt.score)}
                      className={`flex min-h-[44px] w-full items-start gap-3 rounded-[10px] border px-4 py-3 text-left text-sm transition ${
                        active
                          ? "border-primary bg-primary-soft text-ink font-medium"
                          : "border-border-strong bg-surface text-ink hover:bg-canvas"
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          active
                            ? "border-primary bg-primary"
                            : "border-border-strong bg-surface"
                        }`}
                        aria-hidden="true"
                      >
                        {active ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-on-primary" />
                        ) : null}
                      </span>
                      <span>{opt.labelId}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}

function AssessmentSessionContent() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();

  const [stepIdx, setStepIdx] = useState(0);
  const currentLayer = LAYER_ORDER[stepIdx];

  const [riasecAnswers, setRiasecAnswers] = useState<Record<string, number>>({});
  const [bigFiveAnswers, setBigFiveAnswers] = useState<Record<string, number>>({});
  const [workValues, setWorkValues] = useState<Record<string, number>>({});
  const [wamPoints, setWamPoints] = useState({
    wealthPoints: 0,
    autonomyPoints: 0,
    meaningPoints: 0,
  });
  const [readinessAnswers, setReadinessAnswers] = useState<Record<string, number>>({});
  const [academics, setAcademics] = useState<Record<string, number>>({});

  const lastClickRef = useRef<number | null>(null);
  const durationsRef = useRef<number[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [softWarning, setSoftWarning] = useState<string[] | null>(null);

  const usedWamPoints =
    wamPoints.wealthPoints +
    wamPoints.autonomyPoints +
    wamPoints.meaningPoints;
  const remainingWamPoints = WAM_TOTAL_POINTS - usedWamPoints;

  function recordDuration() {
    const now = Date.now();
    if (lastClickRef.current !== null) {
      const delta = Math.min(Math.max(now - lastClickRef.current, 0), 60_000);
      durationsRef.current.push(delta);
    }
    lastClickRef.current = now;
  }

  function adjustWamPoint(
    key: "wealthPoints" | "autonomyPoints" | "meaningPoints",
    delta: 1 | -1,
  ) {
    setWamPoints((prev) => {
      const current = prev[key];
      const nextValue = current + delta;
      const used = prev.wealthPoints + prev.autonomyPoints + prev.meaningPoints;
      if (nextValue < 0 || nextValue > WAM_TOTAL_POINTS) return prev;
      if (delta === 1 && used >= WAM_TOTAL_POINTS) return prev;
      return { ...prev, [key]: nextValue };
    });
  }

  function currentPayload(): Record<string, unknown> {
    if (currentLayer === "riasec") return riasecAnswers;
    if (currentLayer === "bigfive") return bigFiveAnswers;
    if (currentLayer === "work_values") return workValues;
    if (currentLayer === "wam") {
      return {
        wamPoints,
        wamWeights: {
          wealthW: wamPoints.wealthPoints * 10,
          autonomyW: wamPoints.autonomyPoints * 10,
          meaningW: wamPoints.meaningPoints * 10,
        },
      };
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
    if (currentLayer === "work_values") {
      return WORK_VALUES_ITEMS.every(
        (i) => typeof workValues[i.key] === "number",
      );
    }
    if (currentLayer === "wam") {
      return usedWamPoints === WAM_TOTAL_POINTS;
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
            Langkah {stepIdx + 1} dari {LAYER_ORDER.length}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-border-subtle">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${((stepIdx + 1) / LAYER_ORDER.length) * 100}%` }}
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

        {currentLayer === "work_values" && (
          <MultipleChoiceSection
            heading="Nilai kerja apa yang paling penting buatmu?"
            description="Pilih satu kalimat yang paling menggambarkan kebutuhanmu di tempat kerja nanti. Tidak ada jawaban benar atau salah."
            questions={WORK_VALUES_ITEMS}
            answers={workValues}
            onSelect={(key, score) =>
              setWorkValues((prev) => ({ ...prev, [key]: score }))
            }
          />
        )}

        {currentLayer === "wam" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-ink">
                Bagikan 10 poin ke 3 prioritas tujuan kariermu
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Dalam dunia kerja, jarang ada jalur yang sekaligus memberi gaji
                tertinggi, kebebasan penuh, dan dampak sosial maksimal sejak hari
                pertama. Bayangkan kamu punya <strong>10 poin</strong> untuk
                dibagikan sesuai hal yang paling kamu utamakan sekarang (1 poin =
                10%). Semua harus terbagi habis sebelum lanjut.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border-subtle bg-canvas p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={remainingWamPoints === 0 ? "success" : "warm"}>
                  Terpakai: {usedWamPoints} / {WAM_TOTAL_POINTS} poin
                </Badge>
                <span className="text-sm text-ink-muted">
                  {remainingWamPoints === 0
                    ? "Semua poin sudah terbagi."
                    : `Sisa ${remainingWamPoints} poin lagi`}
                </span>
              </div>
              {usedWamPoints > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setWamPoints({
                      wealthPoints: 0,
                      autonomyPoints: 0,
                      meaningPoints: 0,
                    })
                  }
                  className="text-xs font-semibold text-primary underline"
                >
                  Reset poin
                </button>
              ) : null}
            </div>

            <div className="space-y-4">
              {WAM_DIMENSIONS.map((dim) => {
                const points = wamPoints[dim.pointsKey];
                const canAdd = remainingWamPoints > 0 && points < WAM_TOTAL_POINTS;
                const canSub = points > 0;
                return (
                  <div
                    key={dim.key}
                    className="space-y-3 rounded-[12px] border border-border-subtle bg-canvas/60 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <h3 className="font-display text-base font-semibold text-ink">
                          {dim.titleId}{" "}
                          <span className="font-sans text-xs font-normal text-ink-muted">
                            ({dim.englishTerm})
                          </span>
                        </h3>
                        <p className="text-sm text-ink-muted">{dim.descriptionId}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Kurangi poin ${dim.titleId}`}
                          disabled={!canSub}
                          onClick={() => adjustWamPoint(dim.pointsKey, -1)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border-strong bg-surface font-mono text-lg font-semibold text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          −
                        </button>
                        <div className="min-w-[82px] text-center">
                          <p className="font-mono text-base font-semibold text-ink tabular-nums">
                            {points} poin
                          </p>
                          <p className="font-mono text-[11px] text-ink-muted tabular-nums">
                            {points * 10}%
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Tambah poin ${dim.titleId}`}
                          disabled={!canAdd}
                          onClick={() => adjustWamPoint(dim.pointsKey, 1)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border-strong bg-surface font-mono text-lg font-semibold text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div
                      className="grid grid-cols-10 gap-1"
                      aria-hidden="true"
                    >
                      {Array.from({ length: WAM_TOTAL_POINTS }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`h-2 rounded-full ${
                            idx < points ? "bg-primary" : "bg-border-subtle"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="space-y-1 text-xs leading-relaxed text-ink-muted">
                      <p>{dim.examplesId}</p>
                      <p className="text-ink">{dim.tradeOffId}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {currentLayer === "academics" && (
          <MultipleChoiceSection
            heading="Bagaimana pengalaman belajar & praktikmu di 5 bidang ini?"
            description="Pilih pernyataan yang paling dekat dengan kondisimu sekarang. Ini bukan tes IQ dan tidak ada nilai lulus atau gagal."
            questions={ACADEMIC_CLUSTER_ITEMS}
            answers={academics}
            onSelect={(key, score) =>
              setAcademics((prev) => ({ ...prev, [key]: score }))
            }
          />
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
