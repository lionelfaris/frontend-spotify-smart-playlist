"use client";
import { useState } from "react";
import { SeedTrack } from "../types";
import { DNA_FIELDS } from "../utils/constants";
import DnaBar from "./DnaBar";

interface Props {
  seedTrack: SeedTrack;
  onChangeSeed: () => void;
  onRecommend: () => void;
  count: number;
  setCount: (n: number) => void;
  t: any;
  isDark: boolean;
}

export default function SeedTrackCard({ seedTrack, onChangeSeed, onRecommend, count, setCount, t, isDark }: Props) {
  const [seedDnaOpen, setSeedDnaOpen] = useState(false);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 16 };

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ ...card, marginBottom: 16, overflow: "hidden" }}>
        <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, flexShrink: 0, background: "linear-gradient(135deg, #1DB954, #0a6e36)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🎵</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 600, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{seedTrack.name}</p>
            <p style={{ fontSize: 13, color: t.textMuted, margin: "2px 0 0" }}>{seedTrack.artist}</p>
            {seedTrack.genre && seedTrack.genre !== "Unknown" && (
              <span style={{ fontSize: 11, background: t.genreBg, color: t.genreText, padding: "2px 8px", borderRadius: 999, marginTop: 4, display: "inline-block" }}>{seedTrack.genre}</span>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <button onClick={() => setSeedDnaOpen(!seedDnaOpen)} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8, cursor: "pointer", border: `1px solid ${seedDnaOpen ? "#1DB954" : t.border}`, color: seedDnaOpen ? "#1DB954" : t.textMuted, background: "transparent" }}>DNA {seedDnaOpen ? "▲" : "▼"}</button>
            <button onClick={onChangeSeed} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8, cursor: "pointer", border: `1px solid ${t.border}`, color: t.textMuted, background: "transparent" }}>Ganti</button>
          </div>
        </div>
        {seedDnaOpen && (
          <div style={{ padding: "12px 16px 16px", borderTop: `1px solid ${t.border}` }}>
            <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Audio DNA — Seed</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px" }}>
              {DNA_FIELDS.map((f) => <DnaBar key={f.key} field={f} value={(seedTrack as any)[f.key]} t={t} isDark={isDark} />)}
            </div>
          </div>
        )}
      </div>

      <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Jumlah rekomendasi</p>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
        <span style={{ fontSize: 14, color: t.textMuted, minWidth: 100 }}>Lagu diinginkan</span>
        <input type="range" min="5" max="30" value={count} step={1} onChange={(e) => setCount(parseInt(e.target.value))} style={{ flex: 1, accentColor: "#1DB954", height: 4 }} />
        <span style={{ color: "#1DB954", fontWeight: 600, minWidth: 28, textAlign: "right" }}>{count}</span>
      </div>
      <button onClick={onRecommend} style={{ width: "100%", background: "#1DB954", border: "none", borderRadius: 12, padding: "14px 0", fontSize: 15, fontWeight: 600, color: "#000", cursor: "pointer" }}>
        ✨ Generate Playlist
      </button>
    </div>
  );
}
