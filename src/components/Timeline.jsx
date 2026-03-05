import { useMemo } from "react";
import { NEON_TEAL, NEON_PURPLE, BORDER, DIM, MONO, DISPLAY, glowT, glowP, glowTs } from "../constants/tokens";
import { getDays, inRange } from "../utils/dates";

export default function TimelineView({ travels, onTravelClick }) {
  const years = useMemo(() => {
    const s = new Set();
    travels.forEach(t => { s.add(new Date(t.startDate).getFullYear()); s.add(new Date(t.endDate).getFullYear()); });
    return [...s].sort((a, b) => b - a);
  }, [travels]);
  return (
    <div style={{ width: "100%", height: "100%", overflowY: "auto", padding: "32px 24px", fontFamily: MONO }}>
      {years.map(y => <YearBlock key={y} year={y} travels={travels} onTravelClick={onTravelClick} />)}
    </div>
  );
}

function YearBlock({ year, travels, onTravelClick }) {
  return (
    <div style={{ marginBottom: 52 }}>
      <div style={{ fontSize: 48, fontFamily: DISPLAY, fontWeight: 800, color: NEON_TEAL, textShadow: glowT, marginBottom: 28, letterSpacing: "-3px" }}>{year}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 14 }}>
        {Array.from({ length: 12 }, (_, i) => <MonthBlock key={i} year={year} month={i} travels={travels} onTravelClick={onTravelClick} />)}
      </div>
    </div>
  );
}

function MonthBlock({ year, month, travels, onTravelClick }) {
  const name = new Date(year, month).toLocaleString("en", { month: "short" });
  const days = getDays(year, month);
  const dow = new Date(year, month, 1).getDay();
  const travelDays = useMemo(() => {
    const m = {};
    travels.forEach(t => { for (let d = 1; d <= days; d++) { if (inRange(new Date(year, month, d), t.startDate, t.endDate)) m[d] = t; } });
    return m;
  }, [travels, year, month, days]);
  const active = Object.keys(travelDays).length > 0;

  return (
    <div style={{ background: active ? `${NEON_TEAL}04` : "transparent", border: `1px solid ${active ? NEON_TEAL + "12" : BORDER}`, borderRadius: 10, padding: "10px 12px" }}>
      <div style={{ fontSize: 10, fontWeight: 500, color: active ? NEON_TEAL : DIM, marginBottom: 6, textTransform: "uppercase", letterSpacing: "2px", textShadow: active ? glowTs : "none" }}>{name}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
        {["S","M","T","W","T","F","S"].map((d, i) => <div key={i} style={{ fontSize: 7, color: DIM, textAlign: "center", padding: "1px 0" }}>{d}</div>)}
        {Array.from({ length: dow }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map(day => {
          const t = travelDays[day];
          return (
            <div key={day} onClick={() => t && onTravelClick(t)} style={{
              width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 9, fontWeight: t ? 600 : 300, color: t ? NEON_TEAL : DIM,
              borderRadius: "50%", cursor: t ? "pointer" : "default",
              textShadow: t ? glowTs : "none", transition: "all 0.15s",
              boxShadow: t ? `inset 0 0 0 1.5px ${NEON_PURPLE}, ${glowP}` : "none",
            }}
            onMouseEnter={e => { if (t) { e.currentTarget.style.background = `${NEON_PURPLE}20`; e.currentTarget.style.transform = "scale(1.2)"; }}}
            onMouseLeave={e => { if (t) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "scale(1)"; }}}
            >{day}</div>
          );
        })}
      </div>
    </div>
  );
}
