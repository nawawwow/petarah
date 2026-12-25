"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requestOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { detail?: string };
        setError(data.detail ?? "Gagal mengirim OTP.");
        return;
      }
      setStep("otp");
    } catch {
      setError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp_code: otp.trim(), purpose: "LOGIN" }),
      });
      const data = (await res.json()) as { detail?: string };
      if (!res.ok) {
        setError(data.detail ?? "Kode OTP tidak valid.");
        return;
      }
      router.push("/onboarding/pathway");
    } catch {
      setError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-8">
      <div className="petarah-card space-y-6 p-6 sm:p-8">
        <div className="space-y-2">
          <Badge tone="neutral">Masuk Tanpa Kata Sandi</Badge>
          <h1 className="font-display text-2xl font-bold text-ink">
            Masuk ke Petarah
          </h1>
          <p className="text-sm text-ink-muted">
            Kami mengirim kode OTP 6 digit ke email terdaftar Anda (pada mode
            dev lokal, kode muncul di terminal server).
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-[10px] border border-danger bg-danger-soft p-3 text-sm text-danger"
          >
            {error}
          </div>
        ) : null}

        {step === "email" ? (
          <form onSubmit={requestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm font-semibold text-ink">
                Alamat Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="petarah-input"
              />
            </div>
            <button type="submit" disabled={loading} className="petarah-btn-primary w-full">
              {loading ? "Mengirim..." : "Kirim Kode OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-otp" className="block text-sm font-semibold text-ink">
                Kode OTP (6 digit)
              </label>
              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="petarah-input font-mono tracking-widest"
              />
            </div>
            <button type="submit" disabled={loading} className="petarah-btn-primary w-full">
              {loading ? "Memverifikasi..." : "Verifikasi & Masuk"}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-ink-muted">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold text-primary underline">
            Daftar (18+)
          </Link>
        </p>
      </div>
    </div>
  );
}
