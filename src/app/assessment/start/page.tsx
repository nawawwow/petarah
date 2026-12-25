"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/primitives";
import { APP_CONFIG } from "@/lib/config";

export default function AssessmentStartPage() {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/assessments/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disclaimer_accepted: accepted }),
      });
      const data = (await res.json()) as {
        session_id?: string;
        detail?: string;
      };
      if (!res.ok || !data.session_id) {
        setError(
          data.detail ?? "Silakan masuk terlebih dahulu sebelum memulai asesmen.",
        );
        return;
      }
      router.push(`/assessment/${data.session_id}`);
    } catch {
      setError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
      <div className="petarah-card space-y-6 p-6 sm:p-8">
        <div className="space-y-2">
          <Badge tone="info">Langkah 2 · Batasan Non-Klinis</Badge>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Sebelum Memulai Asesmen 6 Langkah
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            Estimasi waktu pengisian sekitar <strong>5–7 menit</strong>. Setiap
            bagian otomatis tersimpan sehingga kamu bisa melanjutkan kapan saja
            jika koneksi terputus.
          </p>
        </div>

        <div className="space-y-3 rounded-[10px] border border-border-subtle bg-canvas p-4 text-sm text-ink-muted">
          <p className="font-semibold text-ink">Yang akan kita ukur:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Minat vokasional (18 butir RIASEC)</li>
            <li>Gaya kerja &amp; kepribadian (15 butir Big Five)</li>
            <li>Nilai kerja (6 soal pilihan ganda deskriptif)</li>
            <li>Prioritas tujuan karier (pembagian 10 poin W-A-M)</li>
            <li>Kesiapan eksplorasi karier (6 butir orisinal, di luar bobot skor)</li>
            <li>Kekuatan klaster akademik &amp; praktik (5 soal pilihan ganda)</li>
          </ol>
        </div>

        <div className="rounded-[10px] border-l-4 border-primary bg-canvas p-4 text-sm text-ink-muted">
          {APP_CONFIG.nonClinicalDisclaimerId}
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-[10px] border border-danger bg-danger-soft p-3 text-sm text-danger"
          >
            {error}{" "}
            <Link href="/login" className="font-semibold underline">
              Masuk di sini
            </Link>
          </div>
        ) : null}

        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[10px] border border-border-strong p-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-1 h-4 w-4 accent-primary"
          />
          <span>
            Saya memahami bahwa hasil Petarah adalah alat bantu eksplorasi
            karier non-klinis, bukan diagnosis psikologis ataupun jaminan
            diterima di perguruan tinggi.
          </span>
        </label>

        <button
          type="button"
          disabled={!accepted || loading}
          onClick={handleStart}
          className="petarah-btn-primary w-full"
        >
          {loading ? "Menyiapkan Sesi..." : "Mulai Asesmen"}
        </button>
      </div>
    </div>
  );
}
