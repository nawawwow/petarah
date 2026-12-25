"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/primitives";

export default function PrivacySettingsPage() {
  const router = useRouter();
  const [hideScores, setHideScores] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submitObjection() {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/v1/privacy/objections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hide_automated_scores: hideScores,
          reason,
        }),
      });
      const data = (await res.json()) as {
        ticket_code?: string;
        detail?: string;
      };
      if (!res.ok) {
        setError(data.detail ?? "Silakan masuk terlebih dahulu.");
        return;
      }
      setMessage(`Tiket keberatan berhasil dibuat: ${data.ticket_code}`);
    } finally {
      setBusy(false);
    }
  }

  async function exportData() {
    setError(null);
    setMessage(null);
    const res = await fetch("/api/v1/privacy/export");
    if (!res.ok) {
      const data = (await res.json()) as { detail?: string };
      setError(data.detail ?? "Gagal mengekspor data. Pastikan Anda sudah masuk.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "petarah-data-export.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Data pribadi berhasil diunduh dalam format JSON.");
  }

  async function deleteAccount() {
    const confirmed = window.confirm(
      "Tindakan ini mengunci akun Anda segera dan menghapus data pribadi permanen maksimal 7 hari kerja. Lanjutkan?",
    );
    if (!confirmed) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/v1/privacy/delete", { method: "POST" });
      const data = (await res.json()) as {
        ticket_code?: string;
        detail?: string;
      };
      if (!res.ok) {
        setError(data.detail ?? "Gagal memproses penghapusan akun.");
        return;
      }
      setMessage(`Permintaan penghapusan dijadwalkan (Tiket: ${data.ticket_code}).`);
      router.push("/");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-12 sm:px-8">
      <header className="space-y-2">
        <Badge tone="info">UU PDP No. 27 Tahun 2022 · Pasal 10 &amp; Pasal 16</Badge>
        <h1 className="font-display text-3xl font-bold text-ink">
          Pengaturan Privasi &amp; Hak Data
        </h1>
        <p className="text-sm text-ink-muted">
          Anda memegang kendali penuh atas data pribadi dan hasil pemrofilan
          otomatis Anda di Petarah.
        </p>
      </header>

      {error ? (
        <div role="alert" className="rounded-[10px] border border-danger bg-danger-soft p-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="rounded-[10px] border border-success bg-success-soft p-3 text-sm text-success">
          {message}
        </div>
      ) : null}

      <section className="petarah-card space-y-4 p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          Keberatan Pemrofilan Otomatis (Pasal 10)
        </h2>
        <p className="text-sm text-ink-muted">
          Anda berhak menolak keputusan berbasis pemrofilan otomatis semata,
          menyembunyikan skor otomatis, dan membaca{" "}
          <Link href="/methodology" className="text-primary underline">
            rumus terbuka Weighted MCDA
          </Link>
          .
        </p>
        <textarea
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Catatan atau pertanyaan untuk tinjauan manusia (opsional)..."
          className="petarah-input"
        />
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={hideScores}
            onChange={(e) => setHideScores(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>Sembunyikan skor otomatis pada halaman hasil saya</span>
        </label>
        <button
          type="button"
          disabled={busy}
          onClick={submitObjection}
          className="petarah-btn-secondary"
        >
          Ajukan Keberatan Pemrofilan Otomatis
        </button>
      </section>

      <section className="petarah-card space-y-4 p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          Unduh Data Saya (Pasal 16)
        </h2>
        <p className="text-sm text-ink-muted">
          Ekspor seluruh data akun, persetujuan, jawaban asesmen, dan catatan
          Uji Realitas Anda dalam format JSON terstruktur.
        </p>
        <button type="button" onClick={exportData} className="petarah-btn-secondary">
          Unduh Data Saya (JSON)
        </button>
      </section>

      <section className="petarah-card space-y-4 border-danger/40 p-6">
        <h2 className="font-display text-lg font-semibold text-danger">
          Hapus Akun Permanen (Pasal 16(2)(g))
        </h2>
        <p className="text-sm text-ink-muted">
          Akses login langsung dicabut dan seluruh data pribadi, tanggal lahir,
          jawaban asesmen, serta refleksi akan dihapus permanen maksimal 7 hari
          kerja (hanya catatan transaksi pajak teranonimisasi yang disimpan bila
          diwajibkan hukum).
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={deleteAccount}
          className="petarah-btn-danger"
        >
          Hapus Akun &amp; Seluruh Data Permanen
        </button>
      </section>
    </div>
  );
}
