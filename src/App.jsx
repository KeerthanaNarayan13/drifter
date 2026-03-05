import { useState, useEffect } from "react";
import {
  NEON_TEAL, NEON_PURPLE, BG, CARD, BORDER, DIM, MID, WHITE,
  BODY, MONO, DISPLAY, glowT, glowTs, loadFonts,
} from "./constants/tokens";
import { TRAVELS } from "./constants/data";
import WorldMap from "./components/WorldMap";
import TimelineView from "./components/Timeline";
import TravelDetail from "./components/TravelDetail";
import TravelForm from "./components/TravelForm";
import UserPopup from "./components/UserPopup";

export default function TravelDiaryApp() {
  const [view, setView] = useState("map");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editTravel, setEditTravel] = useState(null);
  const [travels, setTravels] = useState(TRAVELS);
  const [ready, setReady] = useState(false);

  useEffect(() => { loadFonts(); setTimeout(() => setReady(true), 80); }, []);

  const handleSave = t => { if (editTravel) setTravels(travels.map(x => x.id === t.id ? t : x)); else setTravels([...travels, t]); setShowForm(false); setEditTravel(null); };
  const handleDelete = id => { setTravels(travels.filter(t => t.id !== id)); setSelected(null); };
  const handleEdit = t => { setSelected(null); setEditTravel(t); setShowForm(true); };

  return (
    <div style={{ width: "100vw", height: "100vh", background: BG, color: WHITE, fontFamily: BODY, display: "flex", flexDirection: "column", overflow: "hidden", opacity: ready ? 1 : 0, transition: "opacity 0.5s ease" }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        *::-webkit-scrollbar { width: 3px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: ${NEON_TEAL}25; border-radius: 3px; }
        ::selection { background: ${NEON_TEAL}25; }
      `}</style>

      {/* HEADER */}
      <header style={{ height: 52, minHeight: 52, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", borderBottom: `1px solid ${BORDER}`, position: "relative", zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ width: 34, height: 34, background: "transparent", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4.5, padding: 5, borderRadius: 6 }}
            onMouseEnter={e => e.currentTarget.style.background = `${NEON_TEAL}08`}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            {[0, 1, 2].map(i => <div key={i} style={{ width: 16, height: 1.5, background: menuOpen ? NEON_TEAL : MID, borderRadius: 1, transition: "all 0.3s ease", transform: menuOpen ? (i === 0 ? "rotate(45deg) translate(4px,4px)" : i === 1 ? "scaleX(0)" : "rotate(-45deg) translate(4px,-4px)") : "none", boxShadow: menuOpen ? glowTs : "none" }} />)}
          </button>
          <button onClick={() => { setEditTravel(null); setShowForm(true); }} style={{ width: 34, height: 34, background: "transparent", border: `1px solid ${NEON_TEAL}20`, borderRadius: 6, color: NEON_TEAL, fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 300 }}
            onMouseEnter={e => { e.target.style.background = `${NEON_TEAL}08`; e.target.style.boxShadow = `0 0 10px ${NEON_TEAL}18`; }}
            onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.boxShadow = "none"; }}>+</button>
        </div>
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 15, fontFamily: DISPLAY, fontWeight: 800, color: NEON_TEAL, textShadow: glowT, letterSpacing: "4px" }}>DRIFT</span>
          <span style={{ fontSize: 7, fontFamily: MONO, color: DIM, letterSpacing: "2px" }}>TRAVEL·LOG</span>
        </div>
        <button onClick={() => setUserOpen(!userOpen)} style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${NEON_TEAL}25, ${NEON_PURPLE}25)`, border: `1px solid ${NEON_TEAL}25`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: NEON_TEAL, fontSize: 13, fontFamily: DISPLAY, fontWeight: 600 }}
          onMouseEnter={e => e.target.style.boxShadow = `0 0 14px ${NEON_TEAL}28`}
          onMouseLeave={e => e.target.style.boxShadow = "none"}>A</button>
      </header>

      {/* SIDEBAR */}
      {menuOpen && <>
        <div onClick={() => setMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 30 }} />
        <div style={{ position: "absolute", top: 52, left: 0, width: 200, background: CARD, borderRight: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}`, borderRadius: "0 0 10px 0", zIndex: 40, padding: "6px 5px", animation: "fadeIn 0.15s ease", boxShadow: "8px 8px 30px rgba(0,0,0,0.5)" }}>
          {[{ l: "Map View", v: "map", i: "◎" }, { l: "Timeline", v: "timeline", i: "☰" }].map(({ l, v, i }) => (
            <div key={v} onClick={() => { setView(v); setMenuOpen(false); }} style={{ padding: "10px 14px", fontSize: 12, fontFamily: MONO, color: view === v ? NEON_TEAL : WHITE, cursor: "pointer", borderRadius: 6, display: "flex", alignItems: "center", gap: 8, background: view === v ? `${NEON_TEAL}06` : "transparent", textShadow: view === v ? glowTs : "none" }}
              onMouseEnter={e => { if (view !== v) e.currentTarget.style.background = `${NEON_TEAL}04`; }}
              onMouseLeave={e => { if (view !== v) e.currentTarget.style.background = "transparent"; }}><span style={{ fontSize: 14 }}>{i}</span>{l}</div>
          ))}
          <div style={{ height: 1, background: BORDER, margin: "6px 8px" }} />
          <div style={{ padding: "6px 14px" }}>
            <div style={{ fontSize: 8, fontFamily: MONO, color: DIM, textTransform: "uppercase", letterSpacing: "2px", marginBottom: 8 }}>Stats</div>
            {[{ l: "Trips", v: travels.length }, { l: "Countries", v: new Set(travels.map(t => t.countryCode)).size }, { l: "Days", v: travels.reduce((a, t) => a + Math.round((new Date(t.endDate) - new Date(t.startDate)) / 864e5), 0) }].map(({ l, v }) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                <span style={{ fontSize: 10, fontFamily: MONO, color: DIM }}>{l}</span>
                <span style={{ fontSize: 13, fontFamily: DISPLAY, fontWeight: 700, color: NEON_TEAL, textShadow: glowTs }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </>}

      {/* MAIN */}
      <main style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)", zIndex: 20, display: "flex", gap: 1, background: `${CARD}dd`, borderRadius: 6, padding: 2, border: `1px solid ${BORDER}`, backdropFilter: "blur(10px)" }}>
          {["map", "timeline"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ padding: "5px 14px", fontSize: 9, fontFamily: MONO, fontWeight: 500, color: view === v ? NEON_TEAL : DIM, background: view === v ? `${NEON_TEAL}0c` : "transparent", border: "none", borderRadius: 4, cursor: "pointer", textTransform: "uppercase", letterSpacing: "2px", textShadow: view === v ? glowTs : "none" }}>{v}</button>
          ))}
        </div>
        {view === "map" ? <WorldMap travels={travels} onMarkerClick={setSelected} /> : <TimelineView travels={travels} onTravelClick={setSelected} />}
      </main>

      {/* STATUS BAR */}
      <div style={{ height: 24, minHeight: 24, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", borderTop: `1px solid ${BORDER}`, fontSize: 8, fontFamily: MONO, color: DIM, letterSpacing: "1px" }}>
        <span>{travels.length} trips · {new Set(travels.map(t => t.countryCode)).size} countries</span>
        <span>{view === "map" ? "scroll to zoom · drag to pan" : ""}</span>
      </div>

      {/* POPUPS */}
      {userOpen && <UserPopup onClose={() => setUserOpen(false)} />}
      {selected && <TravelDetail travel={selected} onClose={() => setSelected(null)} onEdit={handleEdit} onDelete={handleDelete} />}
      {showForm && <TravelForm travel={editTravel} onSave={handleSave} onClose={() => { setShowForm(false); setEditTravel(null); }} />}
    </div>
  );
}
