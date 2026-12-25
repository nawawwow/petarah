import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  type DocumentProps,
} from "@react-pdf/renderer";
import type { ReactElement } from "react";
import { APP_CONFIG } from "@/lib/config";

export interface PdfPathwayRow {
  rank: number;
  slotType: string;
  occupationTitle: string;
  programName: string;
  degreeLevel: string;
  totalScore: number;
  aiBandLabel: string;
  shields: readonly string[];
  marketDataStatus: string;
  sources: readonly string[];
  portfolioNote: string | null;
}

export interface PdfMissionRow {
  pillar: string;
  title: string;
  pathwayLabel?: string;
  status: string;
}

export interface PetarahPdfProps {
  generatedAt: string;
  scoringVersion: string;
  datasetVersion: string;
  confidenceLevel: string;
  snbtEligible: boolean;
  allowedChannels: readonly string[];
  pathways: readonly PdfPathwayRow[];
  missions: readonly PdfMissionRow[];
}

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 10,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
    fontFamily: "Helvetica",
    lineHeight: 1.45,
  },
  topBar: {
    height: 4,
    backgroundColor: "#0F766E",
    marginBottom: 16,
  },
  brand: {
    fontSize: 18,
    fontWeight: 700,
    color: "#0F766E",
    lineHeight: 1.25,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: "#475569",
    marginBottom: 14,
  },
  heading: {
    fontSize: 12,
    fontWeight: 700,
    color: "#0F172A",
    marginTop: 12,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 3,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 4,
    marginBottom: 10,
    fontSize: 9,
  },
  card: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 6,
    padding: 9,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: "#0F172A",
  },
  cardMeta: {
    fontSize: 8.5,
    color: "#475569",
    marginTop: 2,
  },
  badge: {
    fontSize: 8,
    color: "#115E59",
    marginBottom: 2,
  },
  missionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    fontSize: 9,
  },
  disclaimer: {
    marginTop: 14,
    padding: 8,
    backgroundColor: "#F8FAFC",
    borderLeftWidth: 3,
    borderLeftColor: "#0F766E",
    fontSize: 8,
    color: "#475569",
  },
});

const SLOT_LABELS: Readonly<Record<string, string>> = {
  PRIMARY_FIT: "Jalur Utama",
  ADJACENT_PIVOT: "Alternatif Terkait",
  LONG_TAIL: "Eksplorasi Anti-Bias",
};

/**
 * Builds the Document element directly for `@react-pdf/renderer` `renderToBuffer`.
 * Keeps the summary <= 4 A4 pages (AC-06.2).
 */
export function buildPetarahSummaryPdf(
  props: PetarahPdfProps,
): ReactElement<DocumentProps> {
  return (
    <Document
      title="Petarah — Ringkasan Peta Jalur Karier & Jurusan"
      author="Petarah"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} />
        <Text style={styles.brand}>petarah</Text>
        <Text style={styles.subtitle}>
          Peta arah menuju masa depan. · Ringkasan Portofolio 5 Jalur
        </Text>

        <View style={styles.metaRow}>
          <Text>
            Kelayakan SNPMB 2027:{" "}
            {props.snbtEligible ? "Layak UTBK-SNBT" : "Fokus Jalur Alternatif"}
          </Text>
          <Text>Keyakinan Profil: {props.confidenceLevel}</Text>
          <Text>
            Skor v{props.scoringVersion} · Data {props.datasetVersion}
          </Text>
        </View>

        <Text style={styles.cardMeta}>
          Jalur masuk tersedia: {props.allowedChannels.join(", ")} · Tanggal:{" "}
          {props.generatedAt}
        </Text>

        <Text style={styles.heading}>Portofolio 5 Jalur Rekomendasi</Text>
        {props.pathways.map((item) => (
          <View key={`${item.rank}-${item.programName}`} style={styles.card} wrap={false}>
            <Text style={styles.badge}>
              #{item.rank} · {SLOT_LABELS[item.slotType] ?? item.slotType} ·{" "}
              {item.degreeLevel}
            </Text>
            <Text style={styles.cardTitle}>
              {item.programName} - {item.occupationTitle} ({item.totalScore.toFixed(2)})
            </Text>
            <Text style={styles.cardMeta}>
              Ketahanan AI: {item.aiBandLabel} · Perisai aktif:{" "}
              {item.shields.length > 0 ? item.shields.join(", ") : "Tidak ada"}
            </Text>
            {item.marketDataStatus === "PARTIAL_NO_LOCAL_PAY" ? (
              <Text style={styles.cardMeta}>
                Data Gaji Lokal Belum Tersedia — Referensi Tren Permintaan Global/COL.
              </Text>
            ) : null}
            {item.portfolioNote === "BEST_AVAILABLE_EXPLORATION" ? (
              <Text style={styles.cardMeta}>
                Catatan: Eksplorasi terbaik yang tersedia di bawah ambang skor 60.
              </Text>
            ) : null}
            <Text style={styles.cardMeta}>
              Sumber: {item.sources.join(" · ")}
            </Text>
          </View>
        ))}

        <Text style={styles.heading}>Daftar Misi Uji Realitas</Text>
        {props.missions.length === 0 ? (
          <Text style={styles.cardMeta}>
            Simpan minimal 3 jalur di aplikasi untuk memunculkan misi Explore,
            Experience, dan Think.
          </Text>
        ) : (
          props.missions.slice(0, 9).map((m, idx) => (
            <View key={`${m.pillar}-${idx}`} style={styles.missionRow} wrap={false}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text>
                  [{m.pillar}] {m.title}
                </Text>
                {m.pathwayLabel ? (
                  <Text style={styles.cardMeta}>{m.pathwayLabel}</Text>
                ) : null}
              </View>
              <Text>{m.status}</Text>
            </View>
          ))
        )}

        <View style={styles.disclaimer} wrap={false}>
          <Text>{APP_CONFIG.nonClinicalDisclaimerId}</Text>
          <Text style={{ marginTop: 4 }}>{APP_CONFIG.attributionText}</Text>
        </View>
      </Page>
    </Document>
  );
}
