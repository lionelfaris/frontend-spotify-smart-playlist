export const DNA_FIELDS = [
  { key: "energy", label: "Energy", max: 1, color: "#1DB954" },
  { key: "danceability", label: "Danceability", max: 1, color: "#1DB954" },
  { key: "valence", label: "Valence", max: 1, color: "#f59e0b" },
  { key: "acousticness", label: "Acousticness", max: 1, color: "#60a5fa" },
  { key: "speechiness", label: "Speechiness", max: 1, color: "#a78bfa" },
  { key: "instrumentalness", label: "Instrumentalness", max: 1, color: "#a78bfa" },
  { key: "liveness", label: "Liveness", max: 1, color: "#f87171" },
  { key: "tempo", label: "Tempo", max: 250, color: "#fb923c" },
];

export const isDifferent = (seedVal: number, recVal: number, max: number) => {
  const diff = Math.abs(seedVal - recVal) / max;
  return diff > 0.15;
};

// tes
export const THEMES = {
  dark: {
    bg: "#0a0a0a", surface: "#161616", surfaceHover: "#1e1e1e",
    surfaceDeep: "#111111", border: "#2a2a2a", borderHover: "#444444",
    text: "#ffffff", textMuted: "#71717a", textFaint: "#3f3f46",
    bar: "#222222", inputBg: "#1a1a1a", genreBg: "#1a1a2e",
    genreText: "#818cf8", energyBadgeBg: "#0d2b16", energyBadgeBorder: "#1a4a28",
    divider: "#1e1e1e",
  },
  light: {
    bg: "#f4f4f5", surface: "#ffffff", surfaceHover: "#f9f9f9",
    surfaceDeep: "#f0f0f0", border: "#e4e4e7", borderHover: "#a1a1aa",
    text: "#09090b", textMuted: "#52525b", textFaint: "#a1a1aa",
    bar: "#e4e4e7", inputBg: "#ffffff", genreBg: "#ede9fe",
    genreText: "#6d28d9", energyBadgeBg: "#dcfce7", energyBadgeBorder: "#86efac",
    divider: "#e4e4e7",
  },
};