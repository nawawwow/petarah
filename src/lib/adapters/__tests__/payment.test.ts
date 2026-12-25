import { afterEach, describe, expect, it } from "vitest";
import { hmacSha256Hex } from "@/lib/crypto";
import { getPaymentAdapter } from "../payment";

const ORIGINAL_ENV = {
  NODE_ENV: process.env.NODE_ENV,
  APP_URL: process.env.APP_URL,
  PAYMENT_PROVIDER: process.env.PAYMENT_PROVIDER,
  PAYMENT_WEBHOOK_SECRET: process.env.PAYMENT_WEBHOOK_SECRET,
};

function setEnv(key: keyof typeof ORIGINAL_ENV, value: string | undefined) {
  const env = process.env as Record<string, string | undefined>;
  if (value === undefined) {
    delete env[key];
  } else {
    env[key] = value;
  }
}

afterEach(() => {
  setEnv("NODE_ENV", ORIGINAL_ENV.NODE_ENV);
  setEnv("APP_URL", ORIGINAL_ENV.APP_URL);
  setEnv("PAYMENT_PROVIDER", ORIGINAL_ENV.PAYMENT_PROVIDER);
  setEnv("PAYMENT_WEBHOOK_SECRET", ORIGINAL_ENV.PAYMENT_WEBHOOK_SECRET);
});

describe("payment adapter verifyWebhook", () => {
  const rawBody = JSON.stringify({ order_id: "ord-123", status: "PAID" });

  it("enforces HMAC when PAYMENT_WEBHOOK_SECRET is configured", () => {
    setEnv("PAYMENT_PROVIDER", "mock");
    setEnv("PAYMENT_WEBHOOK_SECRET", "super-secret-key");
    setEnv("NODE_ENV", "production");
    setEnv("APP_URL", "http://127.0.0.1:3100");

    const adapter = getPaymentAdapter("mock");
    const validSig = hmacSha256Hex(rawBody, "super-secret-key");

    expect(
      adapter.verifyWebhook(
        rawBody,
        new Headers({ "x-petarah-signature": validSig }),
      ),
    ).toBe(true);
    expect(
      adapter.verifyWebhook(
        rawBody,
        new Headers({ "x-petarah-signature": "deadbeef" }),
      ),
    ).toBe(false);
    expect(adapter.verifyWebhook(rawBody, new Headers())).toBe(false);
  });

  it("allows unsigned mock webhooks in production mode only for localhost/127.0.0.1 APP_URL", () => {
    setEnv("PAYMENT_PROVIDER", "mock");
    setEnv("PAYMENT_WEBHOOK_SECRET", undefined);
    setEnv("NODE_ENV", "production");

    const adapter = getPaymentAdapter("mock");

    setEnv("APP_URL", "http://127.0.0.1:3100");
    expect(adapter.verifyWebhook(rawBody, new Headers())).toBe(true);

    setEnv("APP_URL", "http://localhost:3000");
    expect(adapter.verifyWebhook(rawBody, new Headers())).toBe(true);
  });

  it("rejects unsigned mock webhooks in production mode for non-local APP_URL", () => {
    setEnv("PAYMENT_PROVIDER", "mock");
    setEnv("PAYMENT_WEBHOOK_SECRET", undefined);
    setEnv("NODE_ENV", "production");

    const adapter = getPaymentAdapter("mock");

    setEnv("APP_URL", "https://petarah.id");
    expect(adapter.verifyWebhook(rawBody, new Headers())).toBe(false);

    setEnv("APP_URL", "http://localhost.evil.com");
    expect(adapter.verifyWebhook(rawBody, new Headers())).toBe(false);
  });

  it("always rejects unsigned webhooks for midtrans and xendit even locally", () => {
    setEnv("PAYMENT_WEBHOOK_SECRET", undefined);
    setEnv("NODE_ENV", "development");
    setEnv("APP_URL", "http://localhost:3000");

    expect(getPaymentAdapter("midtrans").verifyWebhook(rawBody, new Headers())).toBe(false);
    expect(getPaymentAdapter("xendit").verifyWebhook(rawBody, new Headers())).toBe(false);
  });
});
