import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  aggregateBigFive,
  aggregateRiasec,
  computeReadinessSummary,
} from "@/features/assessment/aggregate";
import {
  computeAgeOnJuly1,
  isAdult18Plus,
  parseIsoDate,
} from "@/lib/age-gate";
import {
  decryptField,
  encryptField,
  hmacSha256Hex,
  verifyWebhookHmac,
} from "@/lib/crypto";
import { Errors, handleApiError } from "@/lib/errors";

describe("crypto helpers", () => {
  const key = randomBytes(32).toString("base64");

  it("round-trips AES-256-GCM encryption and rejects tampered ciphertext", () => {
    const encrypted = encryptField("dimas@petarah.id", key);
    expect(decryptField(encrypted, key)).toBe("dimas@petarah.id");

    const tampered = Buffer.from(encrypted);
    tampered[tampered.length - 1] ^= 0xff;
    expect(() => decryptField(tampered, key)).toThrow();
  });

  it("verifies webhook HMAC signatures using constant-time comparison", () => {
    const body = JSON.stringify({ provider_ref: "MOCK-1", status: "PAID" });
    const secret = "test-webhook-secret";
    const sig = hmacSha256Hex(body, secret);
    expect(verifyWebhookHmac(body, sig, secret)).toBe(true);
    expect(verifyWebhookHmac(body, `sha256=${sig}`, secret)).toBe(true);
    expect(verifyWebhookHmac(body, "deadbeef", secret)).toBe(false);
    expect(verifyWebhookHmac(body, null, secret)).toBe(false);
  });
});

describe("Asia/Jakarta age gate helpers", () => {
  it("enforces exact 18+ boundary relative to Asia/Jakarta calendar date", () => {
    // 2026-12-24T17:30:00Z is 2026-12-25T00:30:00+07:00 in Asia/Jakarta
    const nowUtc = new Date("2026-12-24T17:30:00Z");
    expect(isAdult18Plus("2008-12-25", nowUtc)).toBe(true);
    expect(isAdult18Plus("2008-12-26", nowUtc)).toBe(false);
    expect(parseIsoDate("2008-02-30")).toBeNull();
  });

  it("computes Paket C age on July 1 of rules year", () => {
    expect(computeAgeOnJuly1("2002-07-01", 2027)).toBe(25);
    expect(computeAgeOnJuly1("2002-06-30", 2027)).toBe(25);
    expect(computeAgeOnJuly1("2001-07-01", 2027)).toBe(26);
  });
});

describe("assessment aggregation", () => {
  it("maps Likert 1..5 answers and reverse-scores Big Five items", () => {
    const riasec = aggregateRiasec({ i1: 5, i2: 5, i3: 5, r1: 1, r2: 1, r3: 1 });
    expect(riasec.I).toBe(100);
    expect(riasec.R).toBe(0);

    // b3 is reverse-scored: answer 1 -> oriented 5 -> 100
    const traits = aggregateBigFive({ b1: 5, b2: 5, b3: 1 });
    expect(traits.O).toBe(100);

    const readiness = computeReadinessSummary({
      rd1: 5,
      rd2: 5,
      rd3: 4,
      rd4: 4,
      rd5: 5,
      rd6: 4,
    });
    expect(readiness.levelId).toBe("SIAP_MENGEKSPLORASI");
  });
});

describe("RFC 9457 error formatting", () => {
  it("serializes AppError with application/problem+json header", async () => {
    const res = handleApiError(Errors.ageGateUnder18());
    expect(res.status).toBe(403);
    expect(res.headers.get("Content-Type")).toContain("application/problem+json");
    const body = (await res.json()) as { code: string; status: number };
    expect(body.code).toBe("AGE_GATE_UNDER_18");
    expect(body.status).toBe(403);
  });
});
