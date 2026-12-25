import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  APP_URL: z.string().url().default("http://localhost:3000"),
  SESSION_SECRET: z.string().min(16),
  PII_ENCRYPTION_KEY: z.string().min(32),
  OTP_PROVIDER: z.enum(["console", "resend"]).default("console"),
  RESEND_API_KEY: z.string().optional().default(""),
  EMAIL_FROM: z.string().default("Petarah <no-reply@petarah.local>"),
  PAYMENT_PROVIDER: z.enum(["mock", "midtrans", "xendit"]).default("mock"),
  PAYMENT_SERVER_KEY: z.string().optional().default(""),
  PAYMENT_WEBHOOK_SECRET: z.string().optional().default(""),
  ADMISSION_RULES_YEAR: z.coerce.number().int().default(2027),
  SCORING_VERSION: z.literal("2.0.0").default("2.0.0"),
  UNLOCK_PRICE_IDR: z.coerce.number().int().positive().default(49_000),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Parses and caches server environment variables lazily so build-time static analysis
 * never crashes when runtime secrets are absent.
 */
export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Invalid or missing server environment variables: ${keys}`);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function resetEnvCacheForTests(): void {
  cachedEnv = null;
}
