import { randomUUID } from "node:crypto";
import { verifyWebhookHmac } from "@/lib/crypto";

export type PaymentMethod = "QRIS" | "VA";
export type PaymentProviderKey = "mock" | "midtrans" | "xendit";

export interface CreateCheckoutInput {
  orderId: string;
  amountIdr: number;
  method: PaymentMethod;
  description: string;
}

export interface CheckoutPayload {
  provider: "MOCK" | "MIDTRANS" | "XENDIT";
  providerRef: string;
  checkoutUrl: string | null;
  instructions: string;
  expiresAt: string;
}

export interface PaymentAdapter {
  createCheckout(input: CreateCheckoutInput): Promise<CheckoutPayload>;
  verifyWebhook(rawBody: string, headers: Headers): boolean;
}

const mockPaymentAdapter: PaymentAdapter = {
  async createCheckout(input) {
    const providerRef = `MOCK-${input.orderId.slice(0, 8)}-${randomUUID().slice(0, 6).toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    return {
      provider: "MOCK",
      providerRef,
      checkoutUrl: null,
      instructions:
        input.method === "QRIS"
          ? "Mode pengembangan: gunakan tombol simulasi pembayaran QRIS untuk menguji unlock instan."
          : "Mode pengembangan: gunakan tombol simulasi transfer VA untuk menguji unlock instan.",
      expiresAt,
    };
  },
  verifyWebhook(rawBody, headers) {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!secret && process.env.NODE_ENV !== "production") {
      // Allow local mock tests only when explicitly configured with mock provider and dev mode
      return true;
    }
    return verifyWebhookHmac(
      rawBody,
      headers.get("x-petarah-signature"),
      secret ?? "",
    );
  },
};

function createHmacBackedAdapter(
  provider: "MIDTRANS" | "XENDIT",
  headerName: string,
): PaymentAdapter {
  return {
    async createCheckout() {
      throw new Error(
        `${provider} live checkout integration requires merchant keys. Use PAYMENT_PROVIDER=mock locally.`,
      );
    },
    verifyWebhook(rawBody, headers) {
      const secret = process.env.PAYMENT_WEBHOOK_SECRET ?? "";
      return verifyWebhookHmac(rawBody, headers.get(headerName), secret);
    },
  };
}

export function getPaymentAdapter(
  providerOverride?: PaymentProviderKey,
): PaymentAdapter {
  const provider = (
    providerOverride ??
    (process.env.PAYMENT_PROVIDER as PaymentProviderKey | undefined) ??
    "mock"
  ).toLowerCase();

  if (provider === "midtrans") {
    return createHmacBackedAdapter("MIDTRANS", "x-signature-key");
  }
  if (provider === "xendit") {
    return createHmacBackedAdapter("XENDIT", "x-callback-token");
  }
  return mockPaymentAdapter;
}
