import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { APP_CONFIG } from "@/lib/config";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[60rem] space-y-8 px-4 py-12 sm:px-8">
      <header className="space-y-3">
        <Badge tone="info">UU PDP No. 27 Tahun 2022 &amp; UU No. 23 Tahun 2022</Badge>
        <h1 className="font-display text-3xl font-bold text-ink">
          Ringkasan Privasi &amp; Batasan Non-Klinis
        </h1>
        <p className="max-w-[65ch] text-base text-ink-muted">
          Petarah dirancang untuk meminimalkan pengumpulan data pribadi sejak
          awal. Data Anda tidak pernah dijual ke kampus ataupun dipakai untuk
          melatih model AI pihak ketiga.
        </p>
      </header>

      <div className="petarah-card space-y-5 p-6 text-sm leading-relaxed text-ink-muted">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Batas Usia Ketat (18+)
          </h2>
          <p className="mt-1">
            Pada Fase 1, Petarah hanya menerima pengguna berusia 18 tahun ke
            atas (dihitung menurut tanggal server WIB). Pengunjung di bawah 18
            tahun tidak dibuatkan akun, dan tanggal lahir maupun jawabannya
            tidak disimpan sama sekali.
          </p>
        </div>

        <div className="border-t border-border-subtle pt-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Enkripsi &amp; Minimisasi Data
          </h2>
          <p className="mt-1">
            Alamat email, tanggal lahir, dan catatan refleksi Uji Realitas
            dienkripsi di basis data menggunakan{" "}
            <span className="font-mono text-xs text-ink">AES-256-GCM</span>.
            Draf asesmen yang tidak selesai lebih dari 180 hari dihapus berkala.
          </p>
        </div>

        <div className="border-t border-border-subtle pt-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Hak Anda (Pasal 10 &amp; Pasal 16)
          </h2>
          <p className="mt-1">
            Anda dapat mengajukan keberatan terhadap pemrofilan otomatis,
            menyembunyikan skor otomatis, mengunduh seluruh data dalam format
            JSON, atau meminta penghapusan akun permanen (SLA maksimal 7 hari
            kerja) melalui{" "}
            <Link href="/settings/privacy" className="font-semibold text-primary underline">
              Pengaturan Privasi
            </Link>
            .
          </p>
        </div>

        <div className="border-t border-border-subtle pt-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Disclaimer Non-Klinis
          </h2>
          <p className="mt-1">{APP_CONFIG.nonClinicalDisclaimerId}</p>
        </div>
      </div>
    </div>
  );
}
