"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/primitives";

export interface MissionLogItem {
  id: string;
  pillar: "EXPLORE" | "EXPERIENCE" | "THINK";
  missionKey: string;
  programName: string;
  occupationTitle: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  reflectionNote: string;
}

const PILLAR_TONE: Readonly<
  Record<MissionLogItem["pillar"], "primary" | "info" | "warm">
> = {
  EXPLORE: "info",
  EXPERIENCE: "primary",
  THINK: "warm",
};

export function RealityTestBoard({
  initialItems,
}: {
  initialItems: MissionLogItem[];
}) {
  const [items, setItems] = useState<MissionLogItem[]>(initialItems);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function saveMission(item: MissionLogItem) {
    setSavingId(item.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/reality-tests/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: item.status,
          reflection_note: item.reflectionNote,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { detail?: string };
        setFeedback(err.detail ?? "Gagal menyimpan perubahan misi.");
        return;
      }
      setFeedback("Catatan refleksi tersimpan (dienkripsi AES-256-GCM).");
    } catch {
      setFeedback("Koneksi terganggu. Coba lagi.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <p className="rounded-[10px] border border-info bg-info-soft p-3 text-xs text-info">
          {feedback}
        </p>
      ) : null}

      {items.map((item) => (
        <div key={item.id} className="petarah-card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone={PILLAR_TONE[item.pillar]}>{item.pillar}</Badge>
            <select
              value={item.status}
              onChange={(e) => {
                const status = e.target.value as MissionLogItem["status"];
                setItems((prev) =>
                  prev.map((m) => (m.id === item.id ? { ...m, status } : m)),
                );
              }}
              className="min-h-[40px] rounded-[10px] border border-border-strong bg-surface px-3 text-xs font-semibold text-ink"
            >
              <option value="TODO">TODO</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="DONE">DONE</option>
            </select>
          </div>
          <div>
            <p className="font-display text-base font-semibold text-ink">
              {item.programName} → {item.occupationTitle}
            </p>
            <p className="font-mono text-xs text-ink-muted">{item.missionKey}</p>
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor={`note-${item.id}`}
              className="block text-xs font-semibold text-ink"
            >
              Catatan Refleksi Pribadi (Terenkripsi)
            </label>
            <textarea
              id={`note-${item.id}`}
              rows={3}
              value={item.reflectionNote}
              onChange={(e) => {
                const reflectionNote = e.target.value;
                setItems((prev) =>
                  prev.map((m) =>
                    m.id === item.id ? { ...m, reflectionNote } : m,
                  ),
                );
              }}
              placeholder="Catat temuan penting dari wawancara, mini-proyek, atau cek biaya..."
              className="petarah-input"
            />
          </div>
          <button
            type="button"
            disabled={savingId === item.id}
            onClick={() => saveMission(item)}
            className="petarah-btn-secondary"
          >
            {savingId === item.id ? "Menyimpan..." : "Simpan Progres Misi"}
          </button>
        </div>
      ))}
    </div>
  );
}
