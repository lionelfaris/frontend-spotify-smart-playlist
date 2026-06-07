"use client";
import { isDifferent } from "../utils/constants";

export default function DnaBar({ field, value, seedValue, t, isDark }: { field: any, value: number, seedValue?: number, t: any, isDark: boolean }) {
  const pct = Math.min((value / field.max) * 100, 100);
  const seedPct = seedValue !== undefined ? Math.min((seedValue / field.max) * 100, 100) : null;
  const different = seedValue !== undefined && isDifferent(seedValue, value, field.max);

  return (
    <div>
      <div className="flex justify-between mb-1" style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ color: different ? "#fb923c" : t.textMuted, fontSize: 12, fontWeight: different ? 500 : 400 }}>
          {field.label} {different && "⚡"}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {seedPct !== null && (
            <span style={{ fontSize: 11, color: t.textFaint }}>
              seed: {field.key === "tempo" ? `${Math.round(seedValue!)}` : seedValue?.toFixed(2)}
            </span>
          )}
          <span style={{ fontSize: 12, fontWeight: 500, color: different ? "#fb923c" : field.color }}>
            {field.key === "tempo" ? `${Math.round(value)} bpm` : value?.toFixed(2)}
          </span>
        </div>
      </div>
      <div style={{ height: 6, background: t.bar, borderRadius: 4, overflow: "hidden", position: "relative" }}>
        <div style={{ height: "100%", borderRadius: 4, width: `${pct}%`, background: different ? "#fb923c" : field.color, transition: "width 0.3s ease" }} />
        {seedPct !== null && (
          <div style={{ position: "absolute", top: 0, height: "100%", width: 2, background: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)", left: `${seedPct}%` }} />
        )}
      </div>
    </div>
  );
}