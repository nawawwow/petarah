import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
}

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly type: string;

  constructor(options: {
    status: number;
    code: string;
    title: string;
    detail: string;
    typeSlug?: string;
  }) {
    super(options.detail);
    this.name = "AppError";
    this.status = options.status;
    this.code = options.code;
    this.title = options.title;
    this.type = `https://petarah.id/errors/${options.typeSlug ?? options.code.toLowerCase().replaceAll("_", "-")}`;
  }
}

export function problemResponse(problem: ProblemDetails): NextResponse<ProblemDetails> {
  return NextResponse.json(problem, {
    status: problem.status,
    headers: {
      "Content-Type": "application/problem+json; charset=utf-8",
    },
  });
}

export function handleApiError(error: unknown): NextResponse<ProblemDetails> {
  // Let Next.js internal prerender/dynamic signals propagate unhandled
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
  ) {
    throw error;
  }

  if (error instanceof AppError) {
    return problemResponse({
      type: error.type,
      title: error.title,
      status: error.status,
      detail: error.message,
      code: error.code,
    });
  }

  if (error instanceof ZodError) {
    const summary = error.issues
      .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
      .join("; ");
    return problemResponse({
      type: "https://petarah.id/errors/validation-failed",
      title: "Invalid Request Payload",
      status: 400,
      detail: summary,
      code: "VALIDATION_FAILED",
    });
  }

  if (error instanceof SyntaxError) {
    return problemResponse({
      type: "https://petarah.id/errors/invalid-json",
      title: "Malformed JSON Body",
      status: 400,
      detail: "Request body must be valid JSON.",
      code: "INVALID_JSON",
    });
  }

  console.error("[api:error]", error instanceof Error ? error.message : "Unknown error");
  return problemResponse({
    type: "https://petarah.id/errors/internal-error",
    title: "Internal Server Error",
    status: 500,
    detail: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi.",
    code: "INTERNAL_ERROR",
  });
}

export const Errors = {
  ageGateUnder18: () =>
    new AppError({
      status: 403,
      code: "AGE_GATE_UNDER_18",
      title: "Age Requirement Not Met",
      typeSlug: "age-gate-restricted",
      detail:
        "Petarah Phase 1 is restricted to users aged 18 and above. No personal or assessment data has been stored.",
    }),
  unauthorized: (detail = "Sesi tidak valid atau telah berakhir. Silakan masuk kembali.") =>
    new AppError({
      status: 401,
      code: "UNAUTHORIZED",
      title: "Authentication Required",
      detail,
    }),
  forbidden: (detail = "Anda tidak memiliki akses ke sumber daya ini.") =>
    new AppError({
      status: 403,
      code: "FORBIDDEN",
      title: "Access Denied",
      detail,
    }),
  notFound: (detail = "Data tidak ditemukan.") =>
    new AppError({
      status: 404,
      code: "NOT_FOUND",
      title: "Resource Not Found",
      detail,
    }),
  paymentRequired: (
    detail = "Fitur ini memerlukan pembukaan akses satu kali (Rp49.000).",
  ) =>
    new AppError({
      status: 402,
      code: "UNLOCK_REQUIRED",
      title: "Payment Required",
      detail,
    }),
  conflict: (detail: string, code = "CONFLICT") =>
    new AppError({
      status: 409,
      code,
      title: "Resource Conflict",
      detail,
    }),
  badRequest: (detail: string, code = "BAD_REQUEST") =>
    new AppError({
      status: 400,
      code,
      title: "Bad Request",
      detail,
    }),
  invalidWebhookSignature: () =>
    new AppError({
      status: 401,
      code: "INVALID_SIGNATURE",
      title: "Invalid Webhook Signature",
      detail: "HMAC webhook signature verification failed.",
    }),
};
