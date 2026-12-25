import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[75rem] items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center shrink-0"
          aria-label="Petarah Beranda"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logos/petarah_logo_horizontal_light_full.svg"
            alt="Petarah — peta arah berbasis bukti"
            width={168}
            height={38}
            className="logo-light h-7 w-auto sm:h-9"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logos/petarah_logo_horizontal_dark_full.svg"
            alt="Petarah — peta arah berbasis bukti"
            width={168}
            height={38}
            className="logo-dark h-7 w-auto sm:h-9"
          />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 text-sm font-medium text-ink-muted md:flex"
        >
          <Link href="/methodology" className="hover:text-ink">
            Metodologi
          </Link>
          <Link href="/onboarding/pathway" className="hover:text-ink">
            Cek SNPMB 2027
          </Link>
          <Link href="/reality-test" className="hover:text-ink">
            Uji Realitas
          </Link>
          <Link href="/settings/privacy" className="hover:text-ink">
            Privasi
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="petarah-btn-secondary hidden sm:inline-flex"
          >
            Masuk
          </Link>
          <Link href="/register" className="petarah-btn-primary">
            Mulai
          </Link>
        </div>
      </div>
    </header>
  );
}
