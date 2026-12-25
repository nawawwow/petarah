"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/primitives";
import { APP_CONFIG } from "@/lib/config";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<"register" | "otp">("register");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const submittedDob = String(formData.get("dob") ?? "").trim();
    const submittedEmail = String(formData.get("email") ?? "").trim();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const ageRes = await fetch("/api/v1/auth/age-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date_of_birth: submittedDob }),
      });
      const ageData = (await ageRes.json()) as {
        eligible?: boolean;
        detail?: string;
      };
      if (!ageRes.ok) {
        setError(ageData.detail ?? "Tanggal lahir tidak valid.");
        return;
      }
      if (!ageData.eligible) {
        router.push("/waitlist");
        return;
      }

      const regRes = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: submittedEmail,
          date_of_birth: submittedDob,
          consent_accepted: consent,
          consent_version: APP_CONFIG.consentVersion,
        }),
      });
      const regData = (await regRes.json()) as {
        message?: string;
        detail?: string;
      };
      if (!regRes.ok) {
        setError(regData.detail ?? "Gagal mendaftar. Periksa kembali isian Anda.");
        return;
      }
      setEmail(submittedEmail);
      setInfo(
        "Kode OTP 6 digit telah dikirim. Pada mode pengembangan lokal (OTP_PROVIDER=console), cek terminal server Next.js.",
      );
      setStep("otp");
    } catch {
      setError("Koneksi terganggu. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp_code: otp.trim(),
          purpose: "LOGIN",
        }),
      });
      const data = (await res.json()) as { detail?: string };
      if (!res.ok) {
        setError(data.detail ?? "Kode OTP tidak valid.");
        return;
      }
      router.push("/onboarding/pathway");
    } catch {
      setError("Koneksi terganggu. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-8">
      <div className="petarah-card space-y-6 p-6 sm:p-8">
        <div className="space-y-2">
          <Badge tone="primary">Verifikasi Usia 18+ · UU PDP Pasal 20</Badge>
          <h1 className="font-display text-2xl font-bold text-ink">
            {step === "register"
              ? "Buat Akun Petarah"
              : "Masukkan Kode OTP 6 Digit"}
          </h1>
          <p className="text-sm text-ink-muted">
            Saat ini Petarah khusus usia 18 tahun ke atas. Jika usiamu di bawah
            18 tahun, tidak ada tanggal lahir atau jawaban yang kami simpan.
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

        {info ? (
          <div className="rounded-[10px] border border-info bg-info-soft p-3 text-sm text-info">
            {info}
          </div>
        ) : null}

        {step === "register" ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="dob" className="block text-sm font-semibold text-ink">
                Tanggal Lahir
              </label>
              <input
                id="dob"
                name="dob"
                type="date"
                required
                defaultValue=""
                className="petarah-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-semibold text-ink">
                Alamat Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="nama@email.com"
                defaultValue=""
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
                Saya berusia ≥ 18 tahun dan menyetujui pemrosesan data pribadi
                untuk keperluan asesmen karier sesuai{" "}
                <Link href="/privacy" className="text-primary underline">
                  Kebijakan Privasi (UU PDP Pasal 20)
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || !consent}
              className="petarah-btn-primary w-full"
            >
              {loading ? "Memverifikasi..." : "Lanjutkan & Kirim OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="otp" className="block text-sm font-semibold text-ink">
                Kode OTP (6 digit)
              </label>
              <input
                id="otp"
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
            <button
              type="submit"
              disabled={loading || otp.trim().length !== 6}
              className="petarah-btn-primary w-full"
            >
              {loading ? "Memverifikasi OTP..." : "Verifikasi & Masuk"}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-ink-muted">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-primary underline">
            Masuk dengan OTP
          </Link>
        </p>
      </div>
    </div>
  );
}
