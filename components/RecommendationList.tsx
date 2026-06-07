"use client";
import { useState, useRef } from "react";
import { Recommendation, SeedTrack } from "../types";
import { getTrackDescription } from "../services/api";
import { DNA_FIELDS } from "../utils/constants";
import DnaBar from "./DnaBar";

export default function RecommendationList({ recommendations, seedTrack, onSave, t, isDark }: { recommendations: Recommendation[], seedTrack: SeedTrack | null, onSave: () => void, t: any, isDark: boolean }) {
  const [expandedTrack, setExpandedTrack] = useState<string | null>(null);
  const [compareTrack, setCompareTrack] = useState<string | null>(null);
  const [descriptions, setDescriptions] = useState<Record<string, string>>({});
  const [loadingDesc, setLoadingDesc] = useState<string | null>(null);
  const abortControllers = useRef<Map<string, AbortController>>(new Map());
  const DESC_ERROR = "__error__";

  const fetchDesc = async (r: Recommendation) => {
    if (descriptions[r.track_id] && descriptions[r.track_id] !== DESC_ERROR) return;

    const existingController = abortControllers.current.get(r.track_id);
    if (existingController) existingController.abort();

    const controller = new AbortController();
    abortControllers.current.set(r.track_id, controller);
    setLoadingDesc(r.track_id);

    try {
      const data = await getTrackDescription(r, controller.signal);
      setDescriptions((prev) => ({ ...prev, [r.track_id]: data.description }));
    } catch (err: any) {
      if (err.message === "Request dibatalkan") return;
      if (err.message === "429") alert("⏳ API Limit! Tunggu sekitar 15-30 detik.");
      setDescriptions((prev) => ({ ...prev, [r.track_id]: DESC_ERROR }));
    } finally {
      abortControllers.current.delete(r.track_id);
      setLoadingDesc(null);
    }
  };

  const getSimilarity = (distPct: number) => Math.round(distPct);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>{recommendations.length} rekomendasi</p>
        <button onClick={onSave} style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid #1DB954", color: "#1DB954", fontSize: 13, padding: "7px 16px", borderRadius: 10, background: "transparent", cursor: "pointer" }}>🎵 Save to Spotify</button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {recommendations.map((r, i) => (
          <div key={r.track_id}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12, border: `1px solid transparent`, transition: "background 0.15s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = t.surface; e.currentTarget.style.borderColor = t.border; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "transparent"; }}
            >
              <span style={{ fontSize: 13, color: t.textFaint, minWidth: 22, textAlign: "center" }}>{i + 1}</span>
              <div style={{ width: 40, height: 40, background: t.surfaceDeep, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎵</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 500, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.track_name}</p>
                <p style={{ fontSize: 12, color: t.textMuted, margin: "2px 0 0" }}>{r.artists}</p>
                {r.genre && r.genre !== "Unknown" && <span style={{ fontSize: 11, background: t.genreBg, color: t.genreText, padding: "2px 8px", borderRadius: 999, marginTop: 4, display: "inline-block" }}>{r.genre}</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 11, color: t.textMuted, margin: 0 }}>{getSimilarity(r.similarity_dist_percent)}% match</p>
                  <div style={{ width: 48, height: 2, background: t.bar, borderRadius: 2, marginTop: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", background: "#1DB954", width: `${getSimilarity(r.similarity_dist_percent)}%` }} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button onClick={() => setExpandedTrack(expandedTrack === r.track_id ? null : r.track_id)} style={{ fontSize: 11, padding: "4px 8px", borderRadius: 7, cursor: "pointer", border: `1px solid ${expandedTrack === r.track_id ? "#1DB954" : t.border}`, color: expandedTrack === r.track_id ? "#1DB954" : t.textMuted, background: "transparent" }}>DNA</button>
                  <button onClick={() => setCompareTrack(compareTrack === r.track_id ? null : r.track_id)} style={{ fontSize: 11, padding: "4px 8px", borderRadius: 7, cursor: "pointer", border: `1px solid ${compareTrack === r.track_id ? "#fb923c" : t.border}`, color: compareTrack === r.track_id ? "#fb923c" : t.textMuted, background: "transparent" }}>vs Seed</button>
                </div>
              </div>
            </div>

            {(expandedTrack === r.track_id || compareTrack === r.track_id) && (
              <div style={{ margin: "0 12px 8px", padding: 16, background: t.surfaceDeep, border: `1px solid ${t.border}`, borderRadius: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>{compareTrack === r.track_id ? `Compare: ${r.track_name} vs Seed` : "Audio DNA"}</p>
                  {expandedTrack === r.track_id && !descriptions[r.track_id] && loadingDesc !== r.track_id && (
                    <button onClick={() => fetchDesc(r)} style={{ fontSize: 11, background: "#1DB954", color: "#000", border: "none", borderRadius: 12, padding: "4px 12px", cursor: "pointer", fontWeight: 600 }}>✨ Tanya AI</button>
                  )}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px" }}>
                  {DNA_FIELDS.map((f) => <DnaBar key={f.key} field={f} value={(r as any)[f.key]} seedValue={compareTrack === r.track_id ? (seedTrack as any)?.[f.key] : undefined} t={t} isDark={isDark} />)}
                </div>
                {expandedTrack === r.track_id && (descriptions[r.track_id] || loadingDesc === r.track_id) && (
                  <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${t.border}` }}>
                    <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>✨ AI Music Analysis</p>
                    {loadingDesc === r.track_id ? <div style={{ fontSize: 12, color: t.textMuted }}>Menganalisis lagu...</div> :
                      descriptions[r.track_id] === DESC_ERROR ? <div style={{ fontSize: 12, color: "#f87171" }}>Gagal memuat deskripsi. <button onClick={() => fetchDesc(r)} style={{ background: "none", border: "none", color: "#1DB954", cursor: "pointer", textDecoration: "underline" }}>Coba lagi</button></div> :
                        <p style={{ fontSize: 14, color: t.text, lineHeight: 1.6, margin: 0, opacity: 0.85 }}>{descriptions[r.track_id]}</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}