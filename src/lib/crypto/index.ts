import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";

const GCM_IV_BYTES = 12;
const GCM_TAG_BYTES = 16;

/**
 * Decodes a 32-byte base64 key for AES-256-GCM field-level encryption.
 */
export function decodeEncryptionKey(base64Key: string): Buffer {
  const key = Buffer.from(base64Key, "base64");
  if (key.length !== 32) {
    throw new Error("PII_ENCRYPTION_KEY must decode to exactly 32 bytes (base64)");
  }
  return key;
}

/**
 * Binary envelope: [12-byte IV][16-byte authTag][ciphertext].
 */
export function encryptField(plaintext: string, base64Key: string): Buffer {
  const key = decodeEncryptionKey(base64Key);
  const iv = randomBytes(GCM_IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]);
}

export function decryptField(payload: Buffer, base64Key: string): string {
  if (payload.length < GCM_IV_BYTES + GCM_TAG_BYTES) {
    throw new Error("Encrypted payload is truncated or corrupted");
  }
  const key = decodeEncryptionKey(base64Key);
  const iv = payload.subarray(0, GCM_IV_BYTES);
  const tag = payload.subarray(GCM_IV_BYTES, GCM_IV_BYTES + GCM_TAG_BYTES);
  const ciphertext = payload.subarray(GCM_IV_BYTES + GCM_TAG_BYTES);

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function hmacSha256Hex(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value, "utf8").digest("hex");
}

export function normalizeAndHashEmail(email: string, secret: string): string {
  return hmacSha256Hex(email.trim().toLowerCase(), secret);
}

export function hashIpAddress(ip: string, secret: string): string {
  return hmacSha256Hex(ip.trim() || "unknown", secret);
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return timingSafeEqual(bufA, bufB);
}

export function generateOtpCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function generateTicketCode(prefix = "PDP"): string {
  const token = randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${token}`;
}

export function verifyWebhookHmac(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader || !secret) return false;
  const normalizedHeader = signatureHeader.replace(/^sha256=/i, "").trim();
  const expected = hmacSha256Hex(rawBody, secret);
  return timingSafeEqualHex(expected, normalizedHeader);
}
