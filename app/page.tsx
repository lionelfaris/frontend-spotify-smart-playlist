"use client";
import { useState } from "react";
import { THEMES } from "../utils/constants";
import { SeedTrack, Recommendation } from "../types";
import { searchTracks, getRecommendations } from "../services/api";

// Import Komponen
import Header from "../components/Header";
import SeedTrackCard from "../components/SeedTrackCard";
import RecommendationList from "../components/RecommendationList";

export default function Home() {
  const [isDark, setIsDark] = useState(true);
  const t = THEMES[isDark ? "dark" : "light"];

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SeedTrack[]>([]);
  const [seedTrack, setSeedTrack] = useState<SeedTrack | null>(null);
  const [count, setCount] = useState(10);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const results = await searchTracks(query);
      if (results.length === 0) {
        setSearchResults([]);
        alert(`Lagu "${query}" tidak ditemukan di dataset`);
        return;
      }
      setSearchResults(results);
      setSeedTrack(null);
      setRecommendations([]);
    } catch {
      alert("Gagal mencari lagu. Pastikan backend Uvicorn menyala.");
    }
  };

  const handleRecommend = async () => {
    if (!seedTrack) return;
    setLoading(true);
    setRecommendations([]);
    try {
      const recs = await getRecommendations(seedTrack.id, count);
      setRecommendations(recs);
    } catch {
      alert("Gagal generate rekomendasi");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 16 };

  return (
    <div style={{ minHeight: "100vh", background: t.bg, color: t.text, transition: "background 0.25s, color 0.25s" }}>
      <div style={{ maxWidth: 672, margin: "0 auto", padding: "32px 24px" }}>
        
        <Header isDark={isDark} setIsDark={setIsDark} t={t} />

        {/* Input Pencarian */}
        {!seedTrack && (
          <>
            <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Seed song</p>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <input
                style={{ flex: 1, background: t.inputBg, border: `1px solid ${t.border}`, borderRadius: 12, padding: "12px 16px", fontSize: 14, color: t.text, outline: "none" }}
                placeholder="Cari lagu... misal: Good Riddance" value={query}
                onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                onFocus={(e) => (e.target.style.borderColor = "#1DB954")} onBlur={(e) => (e.target.style.borderColor = t.border)}
              />
              <button onClick={handleSearch} style={{ background: "#1DB954", border: "none", borderRadius: 12, padding: "0 20px", fontSize: 14, fontWeight: 600, color: "#000", cursor: "pointer", whiteSpace: "nowrap" }}>Cari</button>
            </div>
          </>
        )}

        {/* Hasil Pencarian Awal */}
        {searchResults.length > 0 && !seedTrack && (
          <div style={{ ...card, overflow: "hidden", marginBottom: 24 }}>
            <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", padding: "12px 16px 8px", margin: 0 }}>Pilih lagu yang dimaksud</p>
            {searchResults.map((track) => (
              <div key={track.id} onClick={() => { setSeedTrack(track); setSearchResults([]); setQuery(""); }}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderTop: `1px solid ${t.border}`, cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceHover)} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div style={{ width: 40, height: 40, borderRadius: 8, flexShrink: 0, background: "linear-gradient(135deg, #1DB954, #0a6e36)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎵</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 500, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{track.name}</p>
                  <p style={{ fontSize: 12, color: t.textMuted, margin: "2px 0 0" }}>{track.artist}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Lagu Utama & Kontrol Rekomendasi */}
        {seedTrack && (
          <SeedTrackCard seedTrack={seedTrack} onChangeSeed={() => { setSeedTrack(null); setRecommendations([]); }} onRecommend={handleRecommend} count={count} setCount={setCount} t={t} isDark={isDark} />
        )}

        {/* Status Loading */}
        {loading && (
          <div style={{ color: t.textMuted, fontSize: 14, padding: "16px 0", borderTop: `1px solid ${t.divider}` }}>
            Mencari {count} lagu dengan DNA audio serupa...
          </div>
        )}

        {/* Daftar Hasil Rekomendasi */}
        {recommendations.length > 0 && (
          <div style={{ paddingTop: 24, borderTop: `1px solid ${t.divider}` }}>
            <RecommendationList recommendations={recommendations} seedTrack={seedTrack} onSave={() => showToast("✅ Playlist berhasil disimpan ke Spotify!")} t={t} isDark={isDark} />
          </div>
        )}

      </div>

      {/* Notifikasi Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", background: "#1DB954", color: "#000", fontSize: 14, fontWeight: 600, padding: "12px 24px", borderRadius: 999, zIndex: 50, boxShadow: "0 4px 24px rgba(29,185,84,0.4)" }}>
          {toast}
        </div>
      )}
    </div>
  );
}