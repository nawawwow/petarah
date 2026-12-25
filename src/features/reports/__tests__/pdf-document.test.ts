import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToBuffer } from "@react-pdf/renderer";
import { describe, expect, it } from "vitest";
import { buildPetarahSummaryPdf } from "../pdf-document";

describe("buildPetarahSummaryPdf", () => {
  it("renders a valid PDF buffer under 2 MB with 5 pathways and 9 mission labels", async () => {
    const doc = buildPetarahSummaryPdf({
      generatedAt: "25 Desember 2026",
      scoringVersion: "2.0.0",
      datasetVersion: "starter-v2026.12.1",
      confidenceLevel: "HIGH",
      snbtEligible: true,
      allowedChannels: ["UTBK_SNBT", "MANDIRI_PTN", "VOCATIONAL_D3_D4"],
      pathways: [
        {
          rank: 1,
          slotType: "PRIMARY_FIT",
          occupationTitle: "Spesialis Keamanan Informasi",
          programName: "Teknik Informatika",
          degreeLevel: "S1",
          totalScore: 84.2,
          aiBandLabel: "Risiko Rendah-Sedang",
          shields: ["P2", "P4"],
          marketDataStatus: "PARTIAL_NO_LOCAL_PAY",
          sources: ["O*NET CC BY 4.0", "COL RI"],
          portfolioNote: null,
        },
        {
          rank: 2,
          slotType: "PRIMARY_FIT",
          occupationTitle: "Insinyur Data",
          programName: "Sains Data",
          degreeLevel: "S1",
          totalScore: 81.5,
          aiBandLabel: "Risiko Rendah-Sedang",
          shields: ["P2"],
          marketDataStatus: "FULL",
          sources: ["O*NET CC BY 4.0"],
          portfolioNote: null,
        },
        {
          rank: 3,
          slotType: "ADJACENT_PIVOT",
          occupationTitle: "Auditor Teknologi",
          programName: "Akuntansi",
          degreeLevel: "S1",
          totalScore: 76.1,
          aiBandLabel: "Risiko Sedang",
          shields: ["P1", "P4"],
          marketDataStatus: "FULL",
          sources: ["ESCO CC BY 4.0"],
          portfolioNote: null,
        },
        {
          rank: 4,
          slotType: "ADJACENT_PIVOT",
          occupationTitle: "Teknisi Jaringan Industri",
          programName: "D4 Rekayasa Jaringan",
          degreeLevel: "D4",
          totalScore: 74.8,
          aiBandLabel: "Risiko Rendah",
          shields: ["P2", "P3"],
          marketDataStatus: "PARTIAL_NO_LOCAL_PAY",
          sources: ["ESCO CC BY 4.0", "COL RI"],
          portfolioNote: null,
        },
        {
          rank: 5,
          slotType: "LONG_TAIL",
          occupationTitle: "Spesialis Ergonomi Kerja",
          programName: "Keselamatan dan Kesehatan Kerja",
          degreeLevel: "S1",
          totalScore: 58.9,
          aiBandLabel: "Risiko Rendah",
          shields: ["P1", "P3", "P4"],
          marketDataStatus: "PARTIAL_NO_LOCAL_PAY",
          sources: ["O*NET CC BY 4.0"],
          portfolioNote: "BEST_AVAILABLE_EXPLORATION",
        },
      ],
      missions: [
        {
          pillar: "EXPLORE",
          title: "Wawancara 1 praktisi bidang pilihan",
          pathwayLabel: "Teknik Informatika - Spesialis Keamanan Informasi",
          status: "DONE",
        },
        {
          pillar: "EXPERIENCE",
          title: "Mini-proyek 1-2 minggu berbantuan AI kritis",
          pathwayLabel: "Teknik Informatika - Spesialis Keamanan Informasi",
          status: "IN_PROGRESS",
        },
        {
          pillar: "THINK",
          title: "Cek biaya, akreditasi & jalur masuk kampus",
          pathwayLabel: "Teknik Informatika - Spesialis Keamanan Informasi",
          status: "TODO",
        },
        {
          pillar: "EXPLORE",
          title: "Wawancara 1 praktisi bidang pilihan",
          pathwayLabel: "Sains Data - Insinyur Data",
          status: "TODO",
        },
        {
          pillar: "EXPERIENCE",
          title: "Mini-proyek 1-2 minggu berbantuan AI kritis",
          pathwayLabel: "Sains Data - Insinyur Data",
          status: "TODO",
        },
        {
          pillar: "THINK",
          title: "Cek biaya, akreditasi & jalur masuk kampus",
          pathwayLabel: "Sains Data - Insinyur Data",
          status: "TODO",
        },
        {
          pillar: "EXPLORE",
          title: "Wawancara 1 praktisi bidang pilihan",
          pathwayLabel: "D4 Rekayasa Jaringan - Teknisi Jaringan Industri",
          status: "TODO",
        },
        {
          pillar: "EXPERIENCE",
          title: "Mini-proyek 1-2 minggu berbantuan AI kritis",
          pathwayLabel: "D4 Rekayasa Jaringan - Teknisi Jaringan Industri",
          status: "TODO",
        },
        {
          pillar: "THINK",
          title: "Cek biaya, akreditasi & jalur masuk kampus",
          pathwayLabel: "D4 Rekayasa Jaringan - Teknisi Jaringan Industri",
          status: "TODO",
        },
      ],
    });

    const buffer = await renderToBuffer(doc);
    expect(buffer.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(buffer.byteLength).toBeLessThan(2 * 1024 * 1024);
  });

  it("does not contain unsupported arrow or inequality glyphs and disables page-break splits", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/features/reports/pdf-document.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/[\u2192\u2264\u2265]/);
    expect(source).toContain("style={styles.card} wrap={false}");
    expect(source).toContain("style={styles.missionRow} wrap={false}");
    expect(source).toContain("style={styles.disclaimer} wrap={false}");
  });
});
