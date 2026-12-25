import { getServerEnv } from "@/lib/env";

export type OtpPurpose = "LOGIN" | "EXPORT" | "DELETE";

export interface SendOtpInput {
  toEmail: string;
  otpCode: string;
  purpose: OtpPurpose;
}

export interface OtpAdapter {
  sendOtp(input: SendOtpInput): Promise<{ provider: string; delivered: boolean }>;
}

const PURPOSE_LABEL_ID: Readonly<Record<OtpPurpose, string>> = {
  LOGIN: "Masuk ke Petarah",
  EXPORT: "Verifikasi Unduh Data (UU PDP Pasal 16)",
  DELETE: "Verifikasi Hapus Akun Permanen (UU PDP Pasal 16)",
};

const consoleOtpAdapter: OtpAdapter = {
  async sendOtp(input) {
    console.info(
      `[OTP:CONSOLE] purpose=${input.purpose} to=${input.toEmail} code=${input.otpCode}`,
    );
    return { provider: "console", delivered: true };
  },
};

const resendOtpAdapter: OtpAdapter = {
  async sendOtp(input) {
    const env = getServerEnv();
    if (!env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is required when OTP_PROVIDER=resend");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [input.toEmail],
        subject: `Kode OTP Petarah: ${input.otpCode}`,
        text: [
          `Halo,`,
          ``,
          `Kode OTP untuk "${PURPOSE_LABEL_ID[input.purpose]}" adalah: ${input.otpCode}`,
          `Kode berlaku 10 menit. Jangan bagikan kode ini kepada siapa pun.`,
          ``,
          `— Petarah ("Peta arah menuju masa depan.")`,
        ].join("\n"),
      }),
    });

    if (!response.ok) {
      throw new Error(`Resend OTP delivery failed with HTTP ${response.status}`);
    }

    return { provider: "resend", delivered: true };
  },
};

export function getOtpAdapter(): OtpAdapter {
  const provider = process.env.OTP_PROVIDER ?? "console";
  return provider === "resend" ? resendOtpAdapter : consoleOtpAdapter;
}
