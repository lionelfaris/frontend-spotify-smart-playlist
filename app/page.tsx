"use client";
import { useState, useRef } from "react";

interface SeedTrack {
  id: string;
  name: string;
  artist: string;
  energy: number;
  tempo: number;
  danceability: number;
  acousticness: number;
  loudness: number;
  speechiness: number;
  instrumentalness: number;
  liveness: number;
  valence: number;
  genre?: string;
}

interface Recommendation {
  track_id: string;
  track_name: string;
  artists: string;
  genre: string;
  energy: number;
  tempo: number;
  danceability: number;
  loudness: number;
  speechiness: number;
  acousticness: number;
  instrumentalness: number;
  liveness: number;
  valence: number;
  similarity_dist: number;
}

const DNA_FIELDS = [
  { key: "energy", label: "Energy", max: 1, color: "#1DB954" },
  { key: "danceability", label: "Danceability", max: 1, color: "#1DB954" },
  { key: "valence", label: "Valence", max: 1, color: "#f59e0b" },
  { key: "acousticness", label: "Acousticness", max: 1, color: "#60a5fa" },
  { key: "speechiness", label: "Speechiness", max: 1, color: "#a78bfa" },
  { key: "instrumentalness", label: "Instrumentalness", max: 1, color: "#a78bfa" },
  { key: "liveness", label: "Liveness", max: 1, color: "#f87171" },
  { key: "tempo", label: "Tempo", max: 250, color: "#fb923c" },
];

const isDifferent = (seedVal: number, recVal: number, max: number) => {
  const diff = Math.abs(seedVal - recVal) / max;
  return diff > 0.15;
};

const DESC_ERROR = "__error__";

// ── Theme tokens ──────────────────────────────────────────────
const THEMES = {
  dark: {
    bg: "#0a0a0a",
    surface: "#161616",
    surfaceHover: "#1e1e1e",
    surfaceDeep: "#111111",
    border: "#2a2a2a",
    borderHover: "#444444",
    text: "#ffffff",
    textMuted: "#71717a",
    textFaint: "#3f3f46",
    bar: "#222222",
    inputBg: "#1a1a1a",
    genreBg: "#1a1a2e",
    genreText: "#818cf8",
    energyBadgeBg: "#0d2b16",
    energyBadgeBorder: "#1a4a28",
    divider: "#1e1e1e",
  },
  light: {
    bg: "#f4f4f5",
    surface: "#ffffff",
    surfaceHover: "#f9f9f9",
    surfaceDeep: "#f0f0f0",
    border: "#e4e4e7",
    borderHover: "#a1a1aa",
    text: "#09090b",
    textMuted: "#52525b",
    textFaint: "#a1a1aa",
    bar: "#e4e4e7",
    inputBg: "#ffffff",
    genreBg: "#ede9fe",
    genreText: "#6d28d9",
    energyBadgeBg: "#dcfce7",
    energyBadgeBorder: "#86efac",
    divider: "#e4e4e7",
  },
};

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
  const [useGenre, setUseGenre] = useState(false);
  const [expandedTrack, setExpandedTrack] = useState<string | null>(null);
  const [seedDnaOpen, setSeedDnaOpen] = useState(false);
  const [compareTrack, setCompareTrack] = useState<string | null>(null);
  const [descriptions, setDescriptions] = useState<Record<string, string>>({});
  const [loadingDesc, setLoadingDesc] = useState<string | null>(null);

  const inFlightRequests = useRef<Set<string>>(new Set());
  const abortControllers = useRef<Map<string, AbortController>>(new Map());

  const fetchDescription = async (r: Recommendation) => {
    if (descriptions[r.track_id] && descriptions[r.track_id] !== DESC_ERROR) return;
    if (inFlightRequests.current.has(r.track_id)) return;

    const existingController = abortControllers.current.get(r.track_id);
    if (existingController) existingController.abort();

    const controller = new AbortController();
    abortControllers.current.set(r.track_id, controller);
    inFlightRequests.current.add(r.track_id);
    setLoadingDesc(r.track_id);

    try {
      const params = new URLSearchParams({
        track_name: r.track_name,
        artist: r.artists,
        energy: r.energy.toString(),
        tempo: r.tempo.toString(),
        danceability: r.danceability.toString(),
        valence: r.valence.toString(),
        acousticness: r.acousticness.toString(),
        genre: r.genre,
      });

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/describe?${params}`,
        { signal: controller.signal }
      );

      if (res.status === 429) {
        showToast("⏳ API Limit! Tunggu sekitar 15-30 detik sebelum mencoba lagi.");
        setDescriptions((prev) => ({ ...prev, [r.track_id]: DESC_ERROR }));
        return;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      setDescriptions((prev) => ({ ...prev, [r.track_id]: data.description }));
    } catch (err: any) {
      if (err.name === "AbortError") return;
      setDescriptions((prev) => ({ ...prev, [r.track_id]: DESC_ERROR }));
    } finally {
      inFlightRequests.current.delete(r.track_id);
      abortControllers.current.delete(r.track_id);
      setLoadingDesc(null);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/search?q=${encodeURIComponent(query)}`
      );
      if (!res.ok) {
        setSearchResults([]);
        alert(`Lagu "${query}" tidak ditemukan di dataset`);
        return;
      }
      const data = await res.json();
      setSearchResults(data.tracks ?? []);
      setSeedTrack(null);
      setRecommendations([]);
    } catch {
      alert("Gagal mencari lagu");
    }
  };

  const handleSelectSeed = (track: SeedTrack) => {
    setSeedTrack(track);
    setSearchResults([]);
    setRecommendations([]);
    setQuery("");
    setExpandedTrack(null);
    setCompareTrack(null);
    setSeedDnaOpen(false);
  };

  const handleChangeSeed = () => {
    setSeedTrack(null);
    setRecommendations([]);
    setSearchResults([]);
    setQuery("");
    setExpandedTrack(null);
    setCompareTrack(null);
    setSeedDnaOpen(false);
  };

  const handleRecommend = async () => {
    if (!seedTrack) return;
    setLoading(true);
    setRecommendations([]);
    setExpandedTrack(null);
    setCompareTrack(null);
    setDescriptions({});
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track_id: seedTrack.id, n: count, use_genre: useGenre }),
      });
      const data = await res.json();
      setRecommendations(data.recommendations);
    } catch {
      alert("Gagal generate rekomendasi");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => showToast("✅ Playlist berhasil disimpan ke Spotify!");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const getSimilarity = (dist: number) => Math.round((1 / (1 + dist)) * 100);

  const renderDnaBar = (
    field: typeof DNA_FIELDS[0],
    value: number,
    seedValue?: number
  ) => {
    const pct = Math.min((value / field.max) * 100, 100);
    const seedPct = seedValue !== undefined ? Math.min((seedValue / field.max) * 100, 100) : null;
    const different = seedValue !== undefined && isDifferent(seedValue, value, field.max);

    return (
      <div key={field.key}>
        <div className="flex justify-between mb-1">
          <span style={{ color: different ? "#fb923c" : t.textMuted, fontSize: 12, fontWeight: different ? 500 : 400 }}>
            {field.label} {different && "⚡"}
          </span>
          <div className="flex items-center gap-2">
            {seedPct !== null && (
              <span style={{ fontSize: 11, color: t.textFaint }}>
                seed: {field.key === "tempo" ? `${Math.round(seedValue!)} bpm` : seedValue?.toFixed(2)}
              </span>
            )}
            <span style={{ fontSize: 12, fontWeight: 500, color: different ? "#fb923c" : field.color }}>
              {field.key === "tempo" ? `${Math.round(value)} bpm` : value?.toFixed(2)}
            </span>
          </div>
        </div>
        <div style={{ height: 6, background: t.bar, borderRadius: 4, overflow: "hidden", position: "relative" }}>
          <div
            style={{
              height: "100%",
              borderRadius: 4,
              width: `${pct}%`,
              background: different ? "#fb923c" : field.color,
              transition: "width 0.3s ease",
            }}
          />
          {seedPct !== null && (
            <div
              style={{
                position: "absolute", top: 0, height: "100%", width: 2,
                background: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)",
                left: `${seedPct}%`,
              }}
            />
          )}
        </div>
      </div>
    );
  };

  const card = {
    background: t.surface,
    border: `1px solid ${t.border}`,
    borderRadius: 16,
  };

  const cardDeep = {
    background: t.surfaceDeep,
    border: `1px solid ${t.border}`,
    borderRadius: 12,
  };

  return (
    <div style={{ minHeight: "100vh", background: t.bg, color: t.text, transition: "background 0.25s, color 0.25s" }}>
      <div style={{ maxWidth: 672, margin: "0 auto", padding: "32px 24px" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, background: "#1DB954", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
              🎵
            </div>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>
                Smart Playlist Generator
              </h1>
              <p style={{ fontSize: 11, color: t.textMuted, marginTop: 2 }}>
                Powered by PySpark ML · Content-Based Filtering
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsDark(!isDark)}
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "7px 14px",
              borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface,
              color: t.textMuted, cursor: "pointer", fontSize: 13, fontWeight: 500,
            }}
          >
            <span style={{ fontSize: 16 }}>{isDark ? "☀️" : "🌙"}</span>
            <span>{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>

        {/* Search */}
        {!seedTrack && (
          <>
            <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
              Seed song
            </p>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <input
                style={{
                  flex: 1, background: t.inputBg, border: `1px solid ${t.border}`,
                  borderRadius: 12, padding: "12px 16px", fontSize: 14, color: t.text, outline: "none",
                }}
                placeholder="Cari lagu... misal: Good Riddance"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                onFocus={(e) => (e.target.style.borderColor = "#1DB954")}
                onBlur={(e) => (e.target.style.borderColor = t.border)}
              />
              <button
                onClick={handleSearch}
                style={{
                  background: "#1DB954", border: "none", borderRadius: 12, padding: "0 20px",
                  fontSize: 14, fontWeight: 600, color: "#000", cursor: "pointer", whiteSpace: "nowrap",
                }}
              >
                Cari
              </button>
            </div>
          </>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div style={{ ...card, overflow: "hidden", marginBottom: 24 }}>
            <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", padding: "12px 16px 8px" }}>
              Pilih lagu yang dimaksud
            </p>
            {searchResults.map((track) => (
              <div
                key={track.id}
                onClick={() => handleSelectSeed(track)}
                style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                  borderTop: `1px solid ${t.border}`, cursor: "pointer", transition: "background 0.15s",
                }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = t.surfaceHover)}
                onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = "transparent")}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                  background: "linear-gradient(135deg, #1DB954, #0a6e36)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
                }}>
                  🎵
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 500, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {track.name}
                  </p>
                  <p style={{ fontSize: 12, color: t.textMuted, margin: "2px 0 0" }}>{track.artist}</p>
                  {track.genre && (
                    <span style={{ fontSize: 11, background: t.genreBg, color: t.genreText, padding: "2px 8px", borderRadius: 999, marginTop: 4, display: "inline-block" }}>
                      {track.genre}
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <span style={{ fontSize: 11, background: t.energyBadgeBg, color: "#1DB954", padding: "2px 8px", borderRadius: 999, border: `1px solid ${t.energyBadgeBorder}` }}>
                    energy {track.energy}
                  </span>
                  <span style={{ fontSize: 11, background: t.energyBadgeBg, color: "#1DB954", padding: "2px 8px", borderRadius: 999, border: `1px solid ${t.energyBadgeBorder}` }}>
                    {Math.round(track.tempo)} bpm
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Seed Card */}
        {seedTrack && (
          <div style={{ ...card, marginBottom: 24, overflow: "hidden" }}>
            <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 12, flexShrink: 0,
                background: "linear-gradient(135deg, #1DB954, #0a6e36)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24,
              }}>
                🎵
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{seedTrack.name}</p>
                <p style={{ fontSize: 13, color: t.textMuted, margin: "2px 0 0" }}>{seedTrack.artist}</p>
                {seedTrack.genre && (
                  <span style={{ fontSize: 11, background: t.genreBg, color: t.genreText, padding: "2px 8px", borderRadius: 999, marginTop: 4, display: "inline-block" }}>
                    {seedTrack.genre}
                  </span>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <button
                  onClick={() => setSeedDnaOpen(!seedDnaOpen)}
                  style={{
                    fontSize: 12, padding: "6px 12px", borderRadius: 8, cursor: "pointer",
                    border: `1px solid ${seedDnaOpen ? "#1DB954" : t.border}`,
                    color: seedDnaOpen ? "#1DB954" : t.textMuted, background: "transparent",
                  }}
                >
                  DNA {seedDnaOpen ? "▲" : "▼"}
                </button>
                <button
                  onClick={handleChangeSeed}
                  style={{
                    fontSize: 12, padding: "6px 12px", borderRadius: 8, cursor: "pointer",
                    border: `1px solid ${t.border}`, color: t.textMuted, background: "transparent",
                  }}
                >
                  Ganti
                </button>
              </div>
            </div>

            {seedDnaOpen && (
              <div style={{ padding: "12px 16px 16px", borderTop: `1px solid ${t.border}` }}>
                <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
                  Audio DNA — Seed
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px" }}>
                  {DNA_FIELDS.map((f) => renderDnaBar(f, (seedTrack as any)[f.key]))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Controls */}
        {seedTrack && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ ...card, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", marginBottom: 16 }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500, margin: 0 }}>Pertimbangkan Genre</p>
                <p style={{ fontSize: 12, color: t.textMuted, margin: "2px 0 0" }}>
                  {useGenre ? "Prioritaskan genre serupa" : "Murni berdasarkan DNA audio"}
                </p>
              </div>
              <button
                onClick={() => setUseGenre(!useGenre)}
                style={{
                  width: 48, height: 24, borderRadius: 999, border: "none",
                  background: useGenre ? "#1DB954" : t.border,
                  position: "relative", cursor: "pointer", flexShrink: 0,
                  transition: "background 0.2s",
                }}
              >
                <div style={{
                  width: 20, height: 20, background: "#fff", borderRadius: "50%",
                  position: "absolute", top: 2, left: useGenre ? 26 : 2, transition: "left 0.2s",
                }} />
              </button>
            </div>

            <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
              Jumlah rekomendasi
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
              <span style={{ fontSize: 14, color: t.textMuted, minWidth: 100 }}>Lagu diinginkan</span>
              <input
                type="range" min="5" max="30" value={count} step={1}
                onChange={(e) => setCount(parseInt(e.target.value))}
                style={{ flex: 1, accentColor: "#1DB954" }}
              />
              <span style={{ color: "#1DB954", fontWeight: 600, minWidth: 28, textAlign: "right" }}>{count}</span>
            </div>

            <button
              onClick={handleRecommend}
              style={{
                width: "100%", background: "#1DB954", border: "none",
                borderRadius: 12, padding: "14px 0", fontSize: 15,
                fontWeight: 600, color: "#000", cursor: "pointer",
              }}
            >
              ✨ Generate Playlist
            </button>
          </div>
        )}

        {/* Empty state */}
        {!seedTrack && searchResults.length === 0 && (
          <div style={{ textAlign: "center", padding: "64px 0", color: t.textFaint }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎧</div>
            <p style={{ color: t.textMuted, margin: "0 0 4px" }}>Belum ada rekomendasi</p>
            <p style={{ fontSize: 14 }}>Cari lagu seed di atas untuk mulai</p>
          </div>
        )}

        {(recommendations.length > 0 || loading) && (
          <hr style={{ border: "none", borderTop: `1px solid ${t.divider}`, margin: "24px 0" }} />
        )}

        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: t.textMuted, fontSize: 14, padding: "16px 0" }}>
            <div style={{
              width: 20, height: 20, border: `2px solid ${t.border}`, borderTopColor: "#1DB954",
              borderRadius: "50%", animation: "spin 0.8s linear infinite",
            }} />
            Mencari {count} lagu dengan DNA audio serupa...
          </div>
        )}

        {/* Results */}
        {recommendations.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
                {recommendations.length} rekomendasi
              </p>
              <button
                onClick={handleSave}
                style={{
                  display: "flex", alignItems: "center", gap: 8, border: "1px solid #1DB954", color: "#1DB954",
                  fontSize: 13, padding: "7px 16px", borderRadius: 10, background: "transparent", cursor: "pointer",
                }}
              >
                🎵 Save to Spotify
              </button>
            </div>

            {compareTrack && (
              <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 11, color: t.textMuted, marginBottom: 12, paddingLeft: 4 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 12, height: 2, background: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)", display: "inline-block" }} />
                  Posisi seed
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 12, height: 6, borderRadius: 3, background: "#fb923c", display: "inline-block" }} />
                  Beda signifikan ⚡
                </span>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {recommendations.map((r, i) => (
                <div key={r.track_id}>
                  <div
                    style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12,
                      border: `1px solid transparent`, transition: "background 0.15s, border-color 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.background = t.surface;
                      (e.currentTarget as HTMLDivElement).style.borderColor = t.border;
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLDivElement).style.background = "transparent";
                      (e.currentTarget as HTMLDivElement).style.borderColor = "transparent";
                    }}
                  >
                    <span style={{ fontSize: 13, color: t.textFaint, minWidth: 22, textAlign: "center" }}>{i + 1}</span>
                    <div style={{
                      width: 40, height: 40, background: t.surfaceDeep, borderRadius: 8,
                      flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
                    }}>
                      🎵
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 500, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {r.track_name}
                      </p>
                      <p style={{ fontSize: 12, color: t.textMuted, margin: "2px 0 0" }}>{r.artists}</p>
                      {r.genre && (
                        <span style={{ fontSize: 11, background: t.genreBg, color: t.genreText, padding: "2px 8px", borderRadius: 999, marginTop: 4, display: "inline-block" }}>
                          {r.genre}
                        </span>
                      )}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <div style={{ textAlign: "right" }}>
                        <p style={{ fontSize: 11, color: t.textMuted, margin: 0 }}>{getSimilarity(r.similarity_dist)}% match</p>
                        <div style={{ width: 48, height: 2, background: t.bar, borderRadius: 2, marginTop: 4, overflow: "hidden" }}>
                          <div style={{ height: "100%", background: "#1DB954", width: `${getSimilarity(r.similarity_dist)}%` }} />
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button
                          onClick={() => {
                            const newExpanded = expandedTrack === r.track_id ? null : r.track_id;
                            setExpandedTrack(newExpanded);
                            // fetchDescription TIDAK LAGI dipanggil otomatis di sini
                          }}
                          style={{
                            fontSize: 11, padding: "4px 8px", borderRadius: 7, cursor: "pointer",
                            border: `1px solid ${expandedTrack === r.track_id ? "#1DB954" : t.border}`,
                            color: expandedTrack === r.track_id ? "#1DB954" : t.textMuted,
                            background: "transparent",
                          }}
                        >
                          DNA
                        </button>
                        <button
                          onClick={() => setCompareTrack(compareTrack === r.track_id ? null : r.track_id)}
                          style={{
                            fontSize: 11, padding: "4px 8px", borderRadius: 7, cursor: "pointer",
                            border: `1px solid ${compareTrack === r.track_id ? "#fb923c" : t.border}`,
                            color: compareTrack === r.track_id ? "#fb923c" : t.textMuted,
                            background: "transparent",
                          }}
                        >
                          vs Seed
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* DNA / Compare Panel */}
                  {(expandedTrack === r.track_id || compareTrack === r.track_id) && (
                    <div style={{ margin: "0 12px 8px", padding: 16, ...cardDeep }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
                          {compareTrack === r.track_id ? `Compare: ${r.track_name} vs Seed` : "Audio DNA"}
                        </p>
                        
                        {/* Tombol AI dipindah ke dalam sini, jadi murni on-demand */}
                        {expandedTrack === r.track_id && !descriptions[r.track_id] && loadingDesc !== r.track_id && (
                          <button
                            onClick={() => fetchDescription(r)}
                            style={{
                              fontSize: 11, background: "#1DB954", color: "#000", border: "none", 
                              borderRadius: 12, padding: "4px 12px", cursor: "pointer", fontWeight: 600
                            }}
                          >
                            ✨ Tanya AI
                          </button>
                        )}
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px" }}>
                        {DNA_FIELDS.map((f) =>
                          renderDnaBar(
                            f,
                            (r as any)[f.key],
                            compareTrack === r.track_id ? (seedTrack as any)?.[f.key] : undefined
                          )
                        )}
                      </div>

                      {/* AI Description */}
                      {expandedTrack === r.track_id && (descriptions[r.track_id] || loadingDesc === r.track_id) && (
                        <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${t.border}` }}>
                          <p style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
                            ✨ AI Music Analysis
                          </p>
                          {loadingDesc === r.track_id ? (
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: t.textMuted, fontSize: 12 }}>
                              <div style={{
                                width: 12, height: 12, border: `1.5px solid ${t.border}`, borderTopColor: "#1DB954",
                                borderRadius: "50%", animation: "spin 0.8s linear infinite",
                              }} />
                              Menganalisis lagu...
                            </div>
                          ) : descriptions[r.track_id] === DESC_ERROR ? (
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <p style={{ fontSize: 12, color: "#f87171", margin: 0 }}>Gagal memuat deskripsi.</p>
                              <button
                                onClick={() => fetchDescription(r)}
                                style={{ fontSize: 12, color: "#1DB954", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                              >
                                Coba lagi
                              </button>
                            </div>
                          ) : descriptions[r.track_id] ? (
                            <p style={{ fontSize: 14, color: t.text, lineHeight: 1.6, margin: 0, opacity: 0.85 }}>
                              {descriptions[r.track_id]}
                            </p>
                          ) : null}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)",
          background: "#1DB954", color: "#000", fontSize: 14, fontWeight: 600,
          padding: "12px 24px", borderRadius: 999, zIndex: 50, whiteSpace: "nowrap",
          boxShadow: "0 4px 24px rgba(29,185,84,0.4)",
        }}>
          {toast}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        input[type=range] { height: 4px; }
      `}</style>
    </div>
  );
}