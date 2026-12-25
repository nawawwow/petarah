"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/primitives";

export default function WaitlistPage() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent_accepted: consent }),
      });
      const data = (await res.json()) as { detail?: string };
      if (!res.ok) {
        setError(data.detail ?? "Gagal menyimpan email.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-8">
      <div className="petarah-card space-y-5 p-6 sm:p-8">
        <Badge tone="info">Daftar Tunggu Pelajar (&lt; 18 Tahun)</Badge>
        <h1 className="font-display text-2xl font-bold text-ink">
          Saat ini Petarah khusus usia 18 tahun ke atas
        </h1>
        <p className="text-sm text-ink-muted">
          Demi melindungi data pribadi anak, kami{" "}
          <strong>tidak menyimpan tanggal lahir ataupun jawaban asesmen</strong>{" "}
          untuk pengunjung di bawah 18 tahun. Jika ingin diberi tahu saat jalur
          persetujuan orang tua/wali dibuka, kamu boleh menitipkan email
          saja secara sukarela.
        </p>

        {submitted ? (
          <div className="space-y-4 rounded-[10px] border border-success bg-success-soft p-4 text-sm text-success">
            <p className="font-semibold">
              Terima kasih — email kamu tercatat untuk kabar pembukaan akses
              pelajar di bawah 18 tahun.
            </p>
            <Link href="/" className="petarah-btn-secondary inline-flex">
              Kembali ke Beranda
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <div
                role="alert"
                className="rounded-[10px] border border-danger bg-danger-soft p-3 text-sm text-danger"
              >
                {error}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label htmlFor="waitlist-email" className="block text-sm font-semibold text-ink">
                Email (opsional)
              </label>
              <input
                id="waitlist-email"
                type="email"
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="petarah-input"
              />
            </div>

            <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[10px] border border-border-strong p-3 text-sm text-ink">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-primary"
              />
              <span>
                Saya setuju email ini hanya dipakai untuk pemberitahuan saat
                akses pelajar di bawah 18 tahun dibuka.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || !consent}
              className="petarah-btn-primary w-full"
            >
              {loading ? "Menyimpan..." : "Gabung Daftar Tunggu"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
