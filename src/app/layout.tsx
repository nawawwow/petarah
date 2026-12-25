import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteHeader } from "@/components/ui/site-header";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Petarah — Peta arah menuju masa depan",
  description:
    "Platform pemetaan 5 jalur kuliah & vokasi berbasis bukti untuk lulusan gap-year Indonesia (18–20 tahun). Skor terbuka Weighted MCDA, cek SNPMB 2027, dan perisai AI P1–P4.",
  icons: {
    icon: [
      {
        url: "/brand/icons/petarah_mark_icon_light_32.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/brand/icons/petarah_mark_icon_light_180.svg",
  },
  openGraph: {
    title: "Petarah — Peta jurusan berbasis bukti, bukan tebakan",
    description:
      "5 lapisan pengukuran, skor terbuka Weighted MCDA, cek kelayakan SNPMB 2027, dan misi uji realitas tanpa sponsor kampus.",
    type: "website",
    locale: "id_ID",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('petarah-theme');
    if (stored === 'dark' || stored === 'light') {
      document.documentElement.setAttribute('data-theme', stored);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-[100dvh] flex flex-col bg-canvas text-ink">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
