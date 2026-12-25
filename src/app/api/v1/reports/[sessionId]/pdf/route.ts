import { renderToBuffer } from "@react-pdf/renderer";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  admissionProfiles,
  getDb,
  occupations,
  realityTestLogs,
  recommendationItems,
  recommendationSets,
  studyPrograms,
} from "@/db";
import {
  fetchFormattedPortfolio,
  isSessionPaid,
} from "@/features/recommendations/service";
import { buildPetarahSummaryPdf } from "@/features/reports/pdf-document";
import { requireAdultSession } from "@/lib/auth/session";
import { Errors, handleApiError } from "@/lib/errors";

const MISSION_TITLE_MAP: Readonly<Record<string, string>> = {
  "explore-practitioner-interview": "Wawancara 1 praktisi bidang pilihan",
  "experience-mini-project": "Mini-proyek 1–2 minggu berbantuan AI kritis",
  "think-cost-accreditation": "Cek biaya, akreditasi & jalur masuk kampus",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const auth = await requireAdultSession();
    const { sessionId } = await context.params;
    const paid = await isSessionPaid(auth.userId, sessionId);
    if (!paid) {
      throw Errors.paymentRequired(
        "Ekspor PDF Ringkasan memerlukan pembukaan akses satu kali (Rp49.000).",
      );
    }

    const db = getDb();
    const portfolio = await fetchFormattedPortfolio(auth.userId, sessionId);
    const [admission] = await db
      .select()
      .from(admissionProfiles)
      .where(eq(admissionProfiles.userId, auth.userId));
    const missionRows = await db
      .select({
        pillar: realityTestLogs.pillar,
        missionKey: realityTestLogs.missionKey,
        status: realityTestLogs.status,
        programName: studyPrograms.nameId,
        occupationTitle: occupations.titleId,
      })
      .from(realityTestLogs)
      .innerJoin(
        recommendationItems,
        eq(realityTestLogs.itemId, recommendationItems.id),
      )
      .innerJoin(
        recommendationSets,
        eq(recommendationItems.setId, recommendationSets.id),
      )
      .innerJoin(
        studyPrograms,
        eq(recommendationItems.studyProgramId, studyPrograms.id),
      )
      .innerJoin(
        occupations,
        eq(recommendationItems.occupationId, occupations.id),
      )
      .where(
        and(
          eq(realityTestLogs.userId, auth.userId),
          eq(recommendationSets.sessionId, sessionId),
        ),
      );

    const pdfItems = portfolio.items
      .filter((item) => "occupation" in item && item.occupation)
      .map((item) => {
        const full = item as {
          rank: number;
          slot_type: string;
          total_score: number;
          market_data_status: string;
          portfolio_note: string | null;
          sources: string[];
          occupation: {
            title_id: string;
            ai_band_label_id: string;
            shields: Record<string, boolean>;
          };
          study_program: { name_id: string; degree_level: string };
        };
        const activeShields = Object.entries(full.occupation.shields)
          .filter(([, enabled]) => enabled)
          .map(([key]) => key);

        return {
          rank: full.rank,
          slotType: full.slot_type,
          occupationTitle: full.occupation.title_id,
          programName: full.study_program.name_id,
          degreeLevel: full.study_program.degree_level,
          totalScore: full.total_score,
          aiBandLabel: full.occupation.ai_band_label_id,
          shields: activeShields,
          marketDataStatus: full.market_data_status,
          sources: full.sources,
          portfolioNote: full.portfolio_note,
        };
      });

    const document = buildPetarahSummaryPdf({
      generatedAt: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      scoringVersion: portfolio.scoring_version,
      datasetVersion: portfolio.dataset_version,
      confidenceLevel: portfolio.confidence_level,
      snbtEligible: admission?.snbtEligible ?? false,
      allowedChannels: admission?.allowedChannels ?? [],
      pathways: pdfItems,
      missions: missionRows.map((m) => ({
        pillar: m.pillar,
        title: MISSION_TITLE_MAP[m.missionKey] ?? m.missionKey,
        pathwayLabel: `${m.programName} - ${m.occupationTitle}`,
        status: m.status,
      })),
    });

    const pdfBuffer = await renderToBuffer(document);
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="petarah-ringkasan-${sessionId.slice(0, 8)}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
