import type { ReactNode } from "react";

export type BadgeTone = "primary" | "info" | "warm" | "success" | "danger" | "neutral";

const TONE_CLASSES: Readonly<Record<BadgeTone, string>> = {
  primary: "bg-primary-soft text-primary-hover",
  info: "bg-info-soft text-info",
  warm: "bg-accent-warm-soft text-accent-warm",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-canvas text-ink-muted border border-border-subtle",
};

export function Badge({
  tone = "primary",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}

/**
 * Horizontal bullet bar used instead of cluttered spider/radar charts on 360px mobile.
 */
export function ScoreBar({
  label,
  value,
  tone = "primary",
}: {
  label: string;
  value: number;
  tone?: "primary" | "info" | "warm";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fillClass =
    tone === "info"
      ? "bg-info"
      : tone === "warm"
        ? "bg-accent-warm"
        : "bg-primary";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-ink-muted">{label}</span>
        <span className="font-mono font-medium text-ink tabular-nums">
          {clamped.toFixed(2)}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-border-subtle">
        <div
          className={`h-full rounded-full ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
