import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { getDays, inRange } from "../utils/dates";

const toNum = d => d.year * 10000 + d.month * 100 + d.day;
const toDateStr = ({ year, month, day }) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export default function TimelineView({ travels, onTravelClick, onAddTrip }) {
  const { MONO } = useTheme();
  const [dragStartPos, setDragStartPos] = useState(null);
  const [dragEndPos, setDragEndPos] = useState(null);
  const isDragging = useRef(false);
  const hasMoved = useRef(false);
  const dragStartRef = useRef(null);
  const dragEndRef = useRef(null);

  const selMin = dragStartPos && dragEndPos ? Math.min(toNum(dragStartPos), toNum(dragEndPos)) : null;
  const selMax = dragStartPos && dragEndPos ? Math.max(toNum(dragStartPos), toNum(dragEndPos)) : null;

  const isSelected = useCallback((year, month, day) => {
    if (selMin === null) return false;
    const n = year * 10000 + month * 100 + day;
    return n >= selMin && n <= selMax;
  }, [selMin, selMax]);

  const isSelEdge = useCallback((year, month, day) => {
    if (selMin === null) return false;
    const n = year * 10000 + month * 100 + day;
    return n === selMin || n === selMax;
  }, [selMin, selMax]);

  const handleDayMouseDown = useCallback((year, month, day, travel, e) => {
    e.preventDefault();
    isDragging.current = true;
    hasMoved.current = false;
    dragStartRef.current = { year, month, day, travel };
    dragEndRef.current = { year, month, day };
    setDragStartPos({ year, month, day });
    setDragEndPos({ year, month, day });
  }, []);

  const handleDayMouseEnter = useCallback((year, month, day) => {
    if (!isDragging.current) return;
    hasMoved.current = true;
    dragEndRef.current = { year, month, day };
    setDragEndPos({ year, month, day });
  }, []);

  useEffect(() => {
    const handleMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      const start = dragStartRef.current;
      const end = dragEndRef.current;
      if (!hasMoved.current && start?.travel) {
        onTravelClick(start.travel);
      } else if (!hasMoved.current && start && !start.travel && onAddTrip) {
        const d = toDateStr(start);
        onAddTrip(d, d);
      } else if (hasMoved.current && start && end && onAddTrip) {
        const sn = toNum(start), en = toNum(end);
        onAddTrip(toDateStr(sn <= en ? start : end), toDateStr(sn <= en ? end : start));
      }
      setDragStartPos(null);
      setDragEndPos(null);
      dragStartRef.current = null;
      dragEndRef.current = null;
      hasMoved.current = false;
    };
    window.addEventListener("mouseup", handleMouseUp);
    return () => window.removeEventListener("mouseup", handleMouseUp);
  }, [onTravelClick, onAddTrip]);

  const years = useMemo(() => {
    const s = new Set();
    travels.forEach(t => {
      s.add(new Date(t.startDate).getFullYear());
      s.add(new Date(t.endDate).getFullYear());
    });
    const cur = new Date().getFullYear();
    s.add(cur); s.add(cur + 1);
    return [...s].sort((a, b) => b - a);
  }, [travels]);

  return (
    <div style={{ width: "100%", height: "100%", overflowY: "auto", padding: "32px 24px", fontFamily: MONO, userSelect: "none" }}>
      {years.map(y => (
        <YearBlock
          key={y} year={y} travels={travels}
          isSelected={isSelected} isSelEdge={isSelEdge}
          onDayMouseDown={handleDayMouseDown} onDayMouseEnter={handleDayMouseEnter}
          isDraggingRef={isDragging}
        />
      ))}
    </div>
  );
}

function YearBlock({ year, travels, isSelected, isSelEdge, onDayMouseDown, onDayMouseEnter, isDraggingRef }) {
  const { NEON_TEAL, DISPLAY, glowT } = useTheme();
  return (
    <div style={{ marginBottom: 52 }}>
      <div style={{ fontSize: 48, fontFamily: DISPLAY, fontWeight: 800, color: NEON_TEAL, textShadow: glowT, marginBottom: 28, letterSpacing: "-3px" }}>{year}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 14 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <MonthBlock
            key={i} year={year} month={i} travels={travels}
            isSelected={isSelected} isSelEdge={isSelEdge}
            onDayMouseDown={onDayMouseDown} onDayMouseEnter={onDayMouseEnter}
            isDraggingRef={isDraggingRef}
          />
        ))}
      </div>
    </div>
  );
}

function MonthBlock({ year, month, travels, isSelected, isSelEdge, onDayMouseDown, onDayMouseEnter, isDraggingRef }) {
  const { NEON_TEAL, BG, BORDER, DIM, glowTs } = useTheme();
  const name = new Date(year, month).toLocaleString("en", { month: "short" });
  const days = getDays(year, month);
  const dow = new Date(year, month, 1).getDay();

  const travelDays = useMemo(() => {
    const m = {};
    travels.forEach(t => {
      for (let d = 1; d <= days; d++) {
        if (inRange(new Date(year, month, d), t.startDate, t.endDate)) m[d] = t;
      }
    });
    return m;
  }, [travels, year, month, days]);

  const active = Object.keys(travelDays).length > 0;

  return (
    <div style={{ background: active ? `${NEON_TEAL}04` : "transparent", border: `1px solid ${active ? NEON_TEAL + "12" : BORDER}`, borderRadius: 10, padding: "10px 12px" }}>
      <div style={{ fontSize: 10, fontWeight: 500, color: active ? NEON_TEAL : DIM, marginBottom: 6, textTransform: "uppercase", letterSpacing: "2px", textShadow: active ? glowTs : "none" }}>{name}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
        {["S","M","T","W","T","F","S"].map((d, i) => (
          <div key={i} style={{ fontSize: 7, color: DIM, textAlign: "center", padding: "1px 0" }}>{d}</div>
        ))}
        {Array.from({ length: dow }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map(day => {
          const t = travelDays[day];
          const sel = isSelected(year, month, day);
          const edge = isSelEdge(year, month, day);
          return (
            <div
              key={day}
              onMouseDown={e => onDayMouseDown(year, month, day, t, e)}
              onMouseEnter={() => onDayMouseEnter(year, month, day)}
              style={{
                width: 24, height: 24,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 9,
                fontWeight: t ? 600 : sel ? 600 : 300,
                color: sel ? BG : t ? NEON_TEAL : DIM,
                borderRadius: edge ? "50%" : sel ? 3 : "50%",
                cursor: "crosshair",
                background: sel ? NEON_TEAL : "transparent",
                boxShadow: t && !sel ? "inset 0 0 0 1.5px #7c2d2d" : "none",
                textShadow: t && !sel ? glowTs : "none",
                transition: "background 0.08s",
              }}
            >{day}</div>
          );
        })}
      </div>
    </div>
  );
}
