import Link from "next/link";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import {
  RealityTestBoard,
  type MissionLogItem,
} from "@/components/reality-test-board";
import { Badge } from "@/components/ui/primitives";
import {
  getDb,
  occupations,
  realityTestLogs,
  recommendationItems,
  studyPrograms,
} from "@/db";
import { getActiveSession } from "@/lib/auth/session";
import { decryptField } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";

async function RealityTestContent() {
  const session = await getActiveSession();
  if (!session) {
    return (
      <div className="petarah-card space-y-4 p-6">
        <Badge tone="neutral">Perlu Masuk</Badge>
        <p className="text-sm text-ink-muted">
          Masuk dengan akun Petarah 18+ Anda untuk melihat daftar misi Explore,
          Experience, dan Think dari jalur yang telah Anda simpan.
        </p>
        <Link href="/login" className="petarah-btn-primary">
          Masuk dengan OTP
        </Link>
      </div>
    );
  }

  const db = getDb();
  const rows = await db
    .select({
      log: realityTestLogs,
      programName: studyPrograms.nameId,
      occupationTitle: occupations.titleId,
    })
    .from(realityTestLogs)
    .innerJoin(
      recommendationItems,
      eq(realityTestLogs.itemId, recommendationItems.id),
    )
    .innerJoin(
      studyPrograms,
      eq(recommendationItems.studyProgramId, studyPrograms.id),
    )
    .innerJoin(occupations, eq(recommendationItems.occupationId, occupations.id))
    .where(eq(realityTestLogs.userId, session.userId));

  if (rows.length === 0) {
    return (
      <div className="petarah-card space-y-4 p-6">
        <Badge tone="info">Belum Ada Misi Aktif</Badge>
        <p className="text-sm text-ink-muted">
          Buka seluruh 5 jalur pada hasil asesmen Anda, lalu klik ikon simpan
          (bookmark) pada minimal 1–3 jalur untuk membuat misi wawancara,
          mini-proyek, dan cek biaya otomatis.
        </p>
        <Link href="/assessment/start" className="petarah-btn-primary">
          Mulai / Lanjutkan Asesmen
        </Link>
      </div>
    );
  }

  const key = getServerEnv().PII_ENCRYPTION_KEY;
  const items: MissionLogItem[] = rows.map((r) => ({
    id: r.log.id,
    pillar: r.log.pillar,
    missionKey: r.log.missionKey,
    programName: r.programName,
    occupationTitle: r.occupationTitle,
    status: r.log.status,
    reflectionNote: r.log.reflectionEncrypted
      ? decryptField(r.log.reflectionEncrypted, key)
      : "",
  }));

  return <RealityTestBoard initialItems={items} />;
}

export default function RealityTestPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-8">
      <header className="space-y-2">
        <Badge tone="primary">Kerangka OECD · Explore / Experience / Think</Badge>
        <h1 className="font-display text-3xl font-bold text-ink">
          Checklist Uji Realitas
        </h1>
        <p className="text-sm text-ink-muted">
          Ubah skor menjadi langkah nyata sebelum mengunci keputusan jurusan.
          Seluruh catatan refleksi Anda dienkripsi di server.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="h-44 w-full animate-pulse rounded-[14px] bg-border-subtle" />
        }
      >
        <RealityTestContent />
      </Suspense>
    </div>
  );
}
