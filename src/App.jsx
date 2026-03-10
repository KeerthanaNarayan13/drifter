import { useState, useEffect } from "react";
import { loadFonts } from "./constants/tokens";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { fetchTravels, upsertTravel, deleteTravel, fetchBucket, upsertBucketItem, deleteBucketItem, fetchSetting, saveSetting } from "./lib/db";
import WorldMap from "./components/WorldMap";
import TimelineView from "./components/Timeline";
import TravelDetail from "./components/TravelDetail";
import TravelForm from "./components/TravelForm";
import UserPopup from "./components/UserPopup";
import BucketListPanel from "./components/BucketList";
import AuthPage from "./components/AuthPage";

export default function App() {
  return <ThemeProvider><TravelDiaryApp /></ThemeProvider>;
}

function TravelDiaryApp() {
  const { NEON_TEAL, NEON_PURPLE, BG, CARD, BORDER, DIM, MID, WHITE, BODY, MONO, DISPLAY, glowT, glowTs, isDark, toggleTheme } = useTheme();
  const [view, setView] = useState("map");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editTravel, setEditTravel] = useState(null);
  const [travels, setTravels] = useState([]);
  const [bucketList, setBucketList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bucketOpen, setBucketOpen] = useState(false);
  const [mapCheckingOff, setMapCheckingOff] = useState(null);
  const [dreamNotif, setDreamNotif] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [ready, setReady] = useState(false);
  const [homeBase, setHomeBase] = useState({ city: "London, UK", coords: [-0.1276, 51.5074] });
  const [homeInput, setHomeInput] = useState("");
  const [homeSaving, setHomeSaving] = useState(false);

  useEffect(() => {
    loadFonts();
    setTimeout(() => setReady(true), 80);
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(u => { setUser(u); setAuthChecked(true); })
      .catch(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([fetchTravels(), fetchBucket(), fetchSetting('homeBase')])
      .then(([trips, bucket, hb]) => {
        setTravels(trips);
        setBucketList(bucket);
        if (hb) setHomeBase(hb);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogout = () => {
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
      .finally(() => { setUser(null); setTravels([]); setBucketList([]); });
  };

  const handleSave = t => {
    const clean = { ...t };
    if (clean._clickedCoords) clean.coords = clean._clickedCoords;
    delete clean._clickedCoords;
    const saved = { ...clean, id: clean.id || Date.now() };
    if (editTravel && editTravel.id) setTravels(prev => prev.map(x => x.id === saved.id ? saved : x));
    else setTravels(prev => [...prev, saved]);
    setShowForm(false); setEditTravel(null);
    // Geocode destination if no coords (form entry without map click)
    (async () => {
      let coords = saved.coords;
      if (!coords) {
        const q = saved.city ? `${saved.city}, ${saved.country || ""}` : saved.to;
        if (q?.trim()) {
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q.trim())}&limit=1`, { headers: { "User-Agent": "drift-travel-diary/1.0" } });
            const data = await res.json();
            if (data[0]) coords = [parseFloat(data[0].lon), parseFloat(data[0].lat)];
          } catch {}
        }
      }
      const final = { ...saved, coords };
      if (coords !== saved.coords) setTravels(prev => prev.map(x => x.id === final.id ? final : x));
      upsertTravel(final).catch(console.error);
    })();
  };
  const handleDelete = id => { setTravels(prev => prev.filter(t => t.id !== id)); setSelected(null); deleteTravel(id).catch(console.error); };
  const handleEdit = t => { setSelected(null); setEditTravel(t); setShowForm(true); };
  const handleMapClick = coords => { setEditTravel({ _clickedCoords: coords }); setShowForm(true); };
  const handleAddTrip = (startDate, endDate) => { setEditTravel({ startDate, endDate }); setShowForm(true); };
  const handleBucketClick = item => {
    setMapCheckingOff(item);
    setEditTravel({ city: item.city, country: item.country, to: `${item.city}, ${item.country}`, countryCode: item.countryCode || "", coords: item.coords, from: "", startDate: "", endDate: "", notes: "", photos: [] });
    setShowForm(true);
  };
  const handleSetHome = () => {
    if (!homeInput.trim()) return;
    setHomeSaving(true);
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(homeInput.trim())}&limit=1`, { headers: { "User-Agent": "drift-travel-diary/1.0" } })
      .then(r => r.json())
      .then(data => {
        if (data.length > 0) {
          const newHome = { city: homeInput.trim(), coords: [parseFloat(data[0].lon), parseFloat(data[0].lat)] };
          setHomeBase(newHome);
          setHomeInput("");
          saveSetting('homeBase', newHome);
        }
      })
      .catch(() => {})
      .finally(() => setHomeSaving(false));
  };

  const handleBucketCheckOffSave = t => {
    const clean = { ...t };
    if (clean._clickedCoords) clean.coords = clean._clickedCoords;
    delete clean._clickedCoords;
    const saved = { ...clean, id: clean.id || Date.now() };
    const updatedBucket = { ...mapCheckingOff, done: true, doneDate: t.endDate };
    setTravels(prev => [...prev, saved]);
    setBucketList(prev => prev.map(b => b.id === mapCheckingOff.id ? updatedBucket : b));
    setDreamNotif({ city: mapCheckingOff.city, country: mapCheckingOff.country });
    setTimeout(() => setDreamNotif(null), 4000);
    setMapCheckingOff(null); setShowForm(false); setEditTravel(null);
    Promise.all([upsertTravel(saved), upsertBucketItem(updatedBucket)]).catch(console.error);
  };

  if (!authChecked) return <div style={{ width: "100vw", height: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 11, fontFamily: MONO, color: DIM, letterSpacing: "3px" }}>LOADING…</span></div>;
  if (!user) return <AuthPage onLogin={setUser} />;

  return (
    <div style={{ width: "100vw", height: "100vh", background: BG, color: WHITE, fontFamily: BODY, display: "flex", flexDirection: "column", overflow: "hidden", opacity: ready ? 1 : 0, transition: "opacity 0.5s ease" }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes dreamIn { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.88); } 18% { opacity: 1; transform: translate(-50%, -50%) scale(1); } 75% { opacity: 1; transform: translate(-50%, -50%) scale(1); } 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.96); } }
        @keyframes starPulse { 0%, 100% { opacity: 0.4; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } }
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
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={toggleTheme} title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            style={{ width: 32, height: 32, background: "transparent", border: `1px solid ${NEON_TEAL}20`, borderRadius: 6, color: NEON_TEAL, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = `${NEON_TEAL}08`; e.currentTarget.style.boxShadow = `0 0 10px ${NEON_TEAL}18`; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.boxShadow = "none"; }}>
            {isDark ? "☀" : "☽"}
          </button>
          <button onClick={() => setUserOpen(!userOpen)} style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${NEON_TEAL}25, ${NEON_PURPLE}25)`, border: `1px solid ${NEON_TEAL}25`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: NEON_TEAL, fontSize: 13, fontFamily: DISPLAY, fontWeight: 600 }}
            onMouseEnter={e => e.target.style.boxShadow = `0 0 14px ${NEON_TEAL}28`}
            onMouseLeave={e => e.target.style.boxShadow = "none"}>{(user.name || user.email || "?")[0].toUpperCase()}</button>
        </div>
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
            {[{ l: "Trips", v: travels.length }, { l: "Countries", v: new Set(travels.map(t => t.countryCode)).size }, { l: "Days", v: travels.filter(t => t.startDate && t.endDate).reduce((a, t) => a + Math.round((new Date(t.endDate) - new Date(t.startDate)) / 86400000),0)}].map(({ l, v }, i) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                <span style={{ fontSize: 10, fontFamily: MONO, color: DIM }}>{l}</span>
                <span style={{ fontSize: 13, fontFamily: DISPLAY, fontWeight: 700, color: NEON_TEAL, textShadow: glowTs }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: BORDER, margin: "6px 8px" }} />
          <div style={{ padding: "6px 14px 10px" }}>
            <div style={{ fontSize: 8, fontFamily: MONO, color: DIM, textTransform: "uppercase", letterSpacing: "2px", marginBottom: 6 }}>Home Base</div>
            <div style={{ fontSize: 10, fontFamily: MONO, color: NEON_TEAL, textShadow: glowTs, marginBottom: 7 }}>{homeBase.city}</div>
            <div style={{ display: "flex", gap: 4 }}>
              <input
                value={homeInput}
                onChange={e => setHomeInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSetHome()}
                placeholder="Change city…"
                style={{ flex: 1, minWidth: 0, padding: "5px 8px", background: BG, border: `1px solid ${BORDER}`, borderRadius: 4, color: WHITE, fontSize: 10, fontFamily: MONO, outline: "none", boxSizing: "border-box" }}
              />
              <button onClick={handleSetHome} style={{ padding: "5px 8px", background: `${NEON_TEAL}10`, border: `1px solid ${NEON_TEAL}28`, borderRadius: 4, color: homeSaving || !homeInput.trim() ? DIM : NEON_TEAL, fontSize: 9, fontFamily: MONO, cursor: "pointer", letterSpacing: "1px", flexShrink: 0 }}>
                {homeSaving ? "…" : "SET"}
              </button>
            </div>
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
        {loading
          ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 11, fontFamily: MONO, color: DIM, letterSpacing: "3px" }}>LOADING…</span></div>
          : view === "map" ? <WorldMap travels={travels} onMarkerClick={setSelected} bucketList={bucketList} onMapClick={handleMapClick} onBucketClick={handleBucketClick} homeBase={homeBase} /> : <TimelineView travels={travels} onTravelClick={setSelected} onAddTrip={handleAddTrip} />}

        {/* BUCKET LIST FLOATING BUTTON */}
        {view === "map" && (
          <button onClick={() => setBucketOpen(true)} style={{ position: "absolute", bottom: 16, right: 16, padding: "8px 14px", background: `${CARD}ee`, border: `1px solid ${NEON_PURPLE}30`, borderRadius: 8, color: NEON_PURPLE, fontSize: 10, fontFamily: MONO, fontWeight: 500, cursor: "pointer", letterSpacing: "2px", display: "flex", alignItems: "center", gap: 7, backdropFilter: "blur(10px)", transition: "all 0.2s", zIndex: 10 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = NEON_PURPLE; e.currentTarget.style.boxShadow = `0 0 16px ${NEON_PURPLE}30`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = `${NEON_PURPLE}30`; e.currentTarget.style.boxShadow = "none"; }}>
            <span style={{ fontSize: 11 }}>✦</span> LIST
            {bucketList.filter(b => !b.done).length > 0 && (
              <span style={{ minWidth: 16, height: 16, background: NEON_PURPLE, borderRadius: "50%", fontSize: 8, color: BG, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, padding: "0 3px" }}>
                {bucketList.filter(b => !b.done).length}
              </span>
            )}
          </button>
        )}
      </main>

      {/* STATUS BAR */}
      <div style={{ height: 24, minHeight: 24, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", borderTop: `1px solid ${BORDER}`, fontSize: 8, fontFamily: MONO, color: DIM, letterSpacing: "1px" }}>
        <span>{travels.length} trips · {new Set(travels.map(t => t.countryCode)).size} countries · {bucketList.filter(b => !b.done).length} dreams</span>
        <span>{view === "map" ? "scroll to zoom · drag to pan" : ""}</span>
      </div>

      {/* DREAM UNLOCKED NOTIFICATION */}
      {dreamNotif && (
        <div style={{ position: "fixed", top: "50%", left: "50%", zIndex: 200, animation: "dreamIn 4s ease forwards", pointerEvents: "none" }}>
          <div style={{ background: `${CARD}f8`, border: `1px solid ${NEON_TEAL}50`, borderRadius: 14, padding: "14px 24px", backdropFilter: "blur(20px)", boxShadow: `0 0 40px ${NEON_TEAL}25, 0 8px 32px rgba(0,0,0,0.7)`, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "center" }}>
              {["✦", "✦", "✦"].map((s, i) => (
                <span key={i} style={{ fontSize: i === 1 ? 16 : 10, color: NEON_TEAL, animation: `starPulse 1.2s ease ${i * 0.3}s infinite`, display: "inline-block" }}>{s}</span>
              ))}
            </div>
            <div>
              <div style={{ fontSize: 9, fontFamily: MONO, color: NEON_TEAL, letterSpacing: "3px", textTransform: "uppercase", marginBottom: 4 }}>Dream Unlocked</div>
              <div style={{ fontSize: 16, fontFamily: DISPLAY, fontWeight: 700, color: WHITE }}>{dreamNotif.city}</div>
              <div style={{ fontSize: 10, fontFamily: MONO, color: DIM, marginTop: 2 }}>{dreamNotif.country}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "center" }}>
              {["✦", "✦", "✦"].map((s, i) => (
                <span key={i} style={{ fontSize: i === 1 ? 16 : 10, color: NEON_TEAL, animation: `starPulse 1.2s ease ${(2 - i) * 0.3}s infinite`, display: "inline-block" }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* POPUPS */}
      {userOpen && <UserPopup user={user} onClose={() => setUserOpen(false)} onLogout={() => { setUserOpen(false); handleLogout(); }} />}
      {selected && <TravelDetail travel={selected} onClose={() => setSelected(null)} onEdit={handleEdit} onDelete={handleDelete} />}
      {showForm && <TravelForm travel={editTravel} onSave={mapCheckingOff ? handleBucketCheckOffSave : handleSave} onClose={() => { setShowForm(false); setEditTravel(null); setMapCheckingOff(null); }} />}
      {bucketOpen && <BucketListPanel items={bucketList} onUpdate={newItems => {
          // Auto-mark done if the dream city is already in travels
          const doneDate = new Date().toISOString().slice(0, 10);
          const finalItems = newItems.map(item => {
            if (item.done) return item;
            const isNew = !bucketList.find(b => b.id === item.id);
            if (isNew && travels.some(t => t.city?.toLowerCase() === item.city?.toLowerCase())) {
              setDreamNotif({ city: item.city, country: item.country });
              setTimeout(() => setDreamNotif(null), 4000);
              return { ...item, done: true, doneDate };
            }
            return item;
          });
          const changed = finalItems.filter(item => {
            const old = bucketList.find(b => b.id === item.id);
            return !old || JSON.stringify(old) !== JSON.stringify(item);
          });
          const deleted = bucketList.filter(b => !finalItems.find(n => n.id === b.id));
          setBucketList(finalItems);
          Promise.all([...changed.map(upsertBucketItem), ...deleted.map(b => deleteBucketItem(b.id))]).catch(console.error);
        }} onClose={() => setBucketOpen(false)} onAddTravel={t => { setTravels(prev => [...prev, t]); upsertTravel(t).catch(console.error); }} />}
    </div>
  );
}
