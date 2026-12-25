import Link from "next/link";
import { APP_CONFIG } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface">
      <div className="mx-auto grid max-w-[75rem] gap-8 px-4 py-10 sm:px-8 md:grid-cols-3">
        <div className="space-y-2">
          <p className="font-display text-base font-bold text-ink">petarah</p>
          <p className="text-sm text-ink-muted">{APP_CONFIG.tagline}</p>
          <p className="font-mono text-xs text-ink-muted tabular-nums">
            v{APP_CONFIG.scoringVersion} · Dataset {APP_CONFIG.datasetVersion}
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-ink-muted">
          <p className="font-semibold text-ink">Navigasi</p>
          <Link href="/methodology" className="hover:text-ink">
            Rumus Weighted MCDA &amp; Sumber Data
          </Link>
          <Link href="/onboarding/pathway" className="hover:text-ink">
            Cek Kelayakan SNPMB 2027
          </Link>
          <Link href="/privacy" className="hover:text-ink">
            Kebijakan Privasi (UU PDP 27/2022)
          </Link>
          <Link href="/settings/privacy" className="hover:text-ink">
            Hak Subjek Data (Pasal 10 &amp; 16)
          </Link>
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-ink-muted">
          <p>{APP_CONFIG.nonClinicalDisclaimerId}</p>
          <p>{APP_CONFIG.attributionText}</p>
        </div>
      </div>
    </footer>
  );
}
