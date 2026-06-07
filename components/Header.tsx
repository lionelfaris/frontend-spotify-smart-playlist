"use client";

export default function Header({ isDark, setIsDark, t }: { isDark: boolean, setIsDark: (val: boolean) => void, t: any }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 40, height: 40, background: "#1DB954", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
          🎵
        </div>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>Smart Playlist Generator</h1>
          <p style={{ fontSize: 11, color: t.textMuted, marginTop: 2 }}>Powered by PySpark ML · Content-Based Filtering</p>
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
  );
}