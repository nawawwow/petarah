"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/primitives";

interface EligibilityResponse {
  rules_year: number;
  snbt_eligible: boolean;
  eligibility_reason_code: string;
  allowed_channels: string[];
  reminders: string[];
}

export default function OnboardingPathwayPage() {
  const [pathwayStatus, setPathwayStatus] = useState<"GAP_YEAR" | "YEAR1_UNDECIDED">("GAP_YEAR");
  const [schoolType, setSchoolType] = useState<"SMA" | "MA" | "SMK" | "MAK" | "PAKET_C">("SMA");
  const [graduationYear, setGraduationYear] = useState(2026);
  const [passedSnbp, setPassedSnbp] = useState(false);
  const [budgetBand, setBudgetBand] = useState<"LOW" | "MID" | "HIGH" | "FLEXIBLE">("MID");
  const [regionCode, setRegionCode] = useState("ID-JB");
  const [result, setResult] = useState<EligibilityResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admissions/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pathway_status: pathwayStatus,
          school_type: schoolType,
          graduation_year: graduationYear,
          passed_snbp_previously: passedSnbp,
          budget_band: budgetBand,
          region_code: regionCode,
        }),
      });
      const data = (await res.json()) as EligibilityResponse & { detail?: string };
      if (!res.ok) {
        setError(data.detail ?? "Silakan masuk terlebih dahulu sebelum menyimpan profil.");
        return;
      }
      setResult(data);
    } catch {
      setError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-12 sm:px-8">
      <div className="space-y-2">
        <Badge tone="primary">Langkah 1 · Aturan Resmi SNPMB 2027</Badge>
        <h1 className="font-display text-3xl font-bold text-ink">
          Cek Kelayakan Jalur Masuk
        </h1>
        <p className="text-sm text-ink-muted">
          Supaya kamu tidak membuang waktu pada jalur yang tertutup aturan,
          kami memeriksa kelayakan UTBK-SNBT 2027 terlebih dahulu.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="petarah-card space-y-5 p-6">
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="status" className="block text-sm font-semibold text-ink">
              Status Saat Ini
            </label>
            <select
              id="status"
              value={pathwayStatus}
              onChange={(e) => setPathwayStatus(e.target.value as "GAP_YEAR" | "YEAR1_UNDECIDED")}
              className="petarah-input"
            >
              <option value="GAP_YEAR">Gap-Year / Calon Mahasiswa</option>
              <option value="YEAR1_UNDECIDED">Mahasiswa Tahun 1 (Belum Yakin)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="school-type" className="block text-sm font-semibold text-ink">
              Asal Sekolah
            </label>
            <select
              id="school-type"
              value={schoolType}
              onChange={(e) =>
                setSchoolType(e.target.value as "SMA" | "MA" | "SMK" | "MAK" | "PAKET_C")
              }
              className="petarah-input"
            >
              <option value="SMA">SMA</option>
              <option value="MA">MA</option>
              <option value="SMK">SMK</option>
              <option value="MAK">MAK</option>
              <option value="PAKET_C">Paket C / Kesetaraan</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="grad-year" className="block text-sm font-semibold text-ink">
              Tahun Kelulusan
            </label>
            <input
              id="grad-year"
              type="number"
              min={2000}
              max={2030}
              value={graduationYear}
              onChange={(e) => setGraduationYear(Number(e.target.value))}
              className="petarah-input font-mono tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="budget" className="block text-sm font-semibold text-ink">
              Kemampuan Biaya Kuliah
            </label>
            <select
              id="budget"
              value={budgetBand}
              onChange={(e) =>
                setBudgetBand(e.target.value as "LOW" | "MID" | "HIGH" | "FLEXIBLE")
              }
              className="petarah-input"
            >
              <option value="LOW">Terjangkau / Prioritas UKT Rendah &amp; Beasiswa</option>
              <option value="MID">Menengah</option>
              <option value="HIGH">Tinggi</option>
              <option value="FLEXIBLE">Fleksibel</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="region" className="block text-sm font-semibold text-ink">
            Kode Provinsi Domisili
          </label>
          <select
            id="region"
            value={regionCode}
            onChange={(e) => setRegionCode(e.target.value)}
            className="petarah-input"
          >
            <option value="ID-JK">DKI Jakarta (ID-JK)</option>
            <option value="ID-JB">Jawa Barat (ID-JB)</option>
            <option value="ID-JT">Jawa Tengah (ID-JT)</option>
            <option value="ID-YO">DI Yogyakarta (ID-YO)</option>
            <option value="ID-JI">Jawa Timur (ID-JI)</option>
            <option value="ID-SU">Sumatera Utara (ID-SU)</option>
            <option value="ID-SN">Sulawesi Selatan (ID-SN)</option>
            <option value="ID-BA">Bali (ID-BA)</option>
            <option value="ID-KT">Kalimantan Tengah (ID-KT)</option>
            <option value="ID-PA">Papua (ID-PA)</option>
          </select>
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[10px] border border-border-strong p-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={passedSnbp}
            onChange={(e) => setPassedSnbp(e.target.checked)}
            className="mt-1 h-4 w-4 accent-primary"
          />
          <span>Saya pernah dinyatakan lulus seleksi SNBP pada tahun sebelumnya.</span>
        </label>

        <button type="submit" disabled={loading} className="petarah-btn-primary w-full">
          {loading ? "Menghitung Kelayakan..." : "Simpan & Cek Kelayakan SNPMB 2027"}
        </button>
      </form>

      {result ? (
        <section className="petarah-card space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone={result.snbt_eligible ? "success" : "danger"}>
              {result.snbt_eligible
                ? "Layak UTBK-SNBT 2027"
                : "UTBK-SNBT 2027 Tidak Terbuka"}
            </Badge>
            <span className="font-mono text-xs text-ink-muted">
              {result.eligibility_reason_code}
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">Jalur masuk yang bisa kamu fokuskan:</p>
            <div className="flex flex-wrap gap-2">
              {result.allowed_channels.map((ch) => (
                <span
                  key={ch}
                  className="rounded-[6px] border border-border-subtle bg-canvas px-2.5 py-1 font-mono text-xs text-ink"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <ul className="list-disc space-y-1 pl-5 text-sm text-ink-muted">
            {result.reminders.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>

          <Link href="/assessment/start" className="petarah-btn-primary">
            Lanjut ke Asesmen 5 Lapisan
          </Link>
        </section>
      ) : null}
    </div>
  );
}
