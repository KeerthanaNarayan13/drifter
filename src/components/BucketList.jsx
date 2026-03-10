import { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { fmtShort } from "../utils/dates";
import TravelForm from "./TravelForm";

const PRIORITY_LABELS = { 1: "MUST", 2: "WANT", 3: "DREAM" };

// ════════════════════ BUCKET LIST PANEL ════════════════════
export default function BucketListPanel({ items, onUpdate, onClose, onAddTravel }) {
  const { NEON_TEAL, NEON_PURPLE, BG, CARD, BORDER, DIM, MID, LIGHT, WHITE, RED, MONO, DISPLAY, BODY } = useTheme();
  const PRIORITY_COLORS = { 1: "#ff3366", 2: "#ffaa00", 3: NEON_TEAL };
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [burnId, setBurnId] = useState(null);
  const [checkingOff, setCheckingOff] = useState(null);

  const pending = items.filter(i => !i.done).sort((a, b) => a.priority - b.priority || (a.targetYear || 9999) - (b.targetYear || 9999));
  const completed = items.filter(i => i.done);

  const handleCheckOff = item => {
    setCheckingOff(item);
  };

  const handleCheckOffSave = t => {
    const clean = { ...t };
    delete clean._clickedCoords;
    const travel = { ...clean, id: clean.id || Date.now(), photos: clean.photos || [], coords: checkingOff.coords || null };
    if (onAddTravel) onAddTravel(travel);
    const doneDate = clean.endDate || new Date().toISOString().slice(0, 10);
    setBurnId(checkingOff.id);
    setTimeout(() => {
      onUpdate(items.map(i => i.id === checkingOff.id ? { ...i, done: true, doneDate } : i));
      setBurnId(null);
    }, 1200);
    setCheckingOff(null);
  };

  const handleUncheck = item => {
    onUpdate(items.map(i => i.id === item.id ? { ...i, done: false, doneDate: null } : i));
  };

  const handleDelete = id => {
    onUpdate(items.filter(i => i.id !== id));
  };

  const handleSave = async item => {
    const placeChanged = editItem && (item.city !== editItem.city || item.country !== editItem.country);
    let coords = placeChanged ? null : (item.coords || null);
    if (!coords && item.city) {
      try {
        const q = encodeURIComponent(`${item.city}${item.country ? ", " + item.country : ""}`);
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${q}&limit=1`,
          { headers: { "User-Agent": "drift-travel-diary/1.0" } }
        );
        const data = await res.json();
        if (data[0]) coords = [parseFloat(data[0].lon), parseFloat(data[0].lat)];
      } catch {}
    }
    const withCoords = { ...item, coords };
    if (editItem) {
      onUpdate(items.map(i => i.id === withCoords.id ? withCoords : i));
    } else {
      onUpdate([...items, { ...withCoords, id: "b" + Date.now() }]);
    }
    setShowAdd(false);
    setEditItem(null);
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(0,0,0,0.5)" }} />

      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0,
        width: Math.min(380, window.innerWidth * 0.88), zIndex: 75,
        background: CARD, borderLeft: `1px solid ${BORDER}`,
        display: "flex", flexDirection: "column",
        animation: "slideInRight 0.3s ease",
        boxShadow: "-20px 0 60px rgba(0,0,0,0.6)",
      }}>
        <style>{`
          @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
          @keyframes burnThrough { 0% { width: 0; opacity: 0; } 20% { opacity: 1; } 100% { width: 100%; opacity: 1; } }
          @keyframes burnGlow {
            0% { box-shadow: none; }
            50% { box-shadow: 0 0 20px ${NEON_TEAL}66, 0 0 40px ${NEON_TEAL}33; }
            100% { box-shadow: none; background: ${NEON_TEAL}08; }
          }
        `}</style>

        {/* Header */}
        <div style={{ padding: "18px 22px", borderBottom: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 16, fontFamily: DISPLAY, fontWeight: 700, color: WHITE }}>Someday</div>
            <div style={{ fontSize: 9, fontFamily: MONO, color: DIM, letterSpacing: "2px", marginTop: 2 }}>
              {pending.length} PENDING · {completed.length} DONE
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <button onClick={() => { setEditItem(null); setShowAdd(true); }} style={{ padding: "6px 12px", background: "transparent", border: `1px solid ${NEON_TEAL}25`, borderRadius: 6, color: NEON_TEAL, fontSize: 10, fontFamily: MONO, cursor: "pointer", letterSpacing: "1px", transition: "all 0.2s" }}
              onMouseEnter={e => e.target.style.background = `${NEON_TEAL}0a`}
              onMouseLeave={e => e.target.style.background = "transparent"}>+ ADD</button>
            <button onClick={onClose} style={{ width: 28, height: 28, background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 6, color: DIM, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
              onMouseEnter={e => { e.target.style.borderColor = NEON_TEAL; e.target.style.color = NEON_TEAL; }}
              onMouseLeave={e => { e.target.style.borderColor = BORDER; e.target.style.color = DIM; }}>✕</button>
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px" }}>
          {pending.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 8, fontFamily: MONO, color: DIM, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 10, paddingLeft: 4 }}>Bucket List</div>
              {pending.map(item => {
                const isBurning = burnId === item.id;
                return (
                  <div key={item.id} style={{
                    padding: "14px 16px", marginBottom: 8,
                    background: isBurning ? `${NEON_TEAL}08` : BG,
                    border: `1px solid ${isBurning ? NEON_TEAL + "30" : BORDER}`,
                    borderRadius: 10, position: "relative", overflow: "hidden",
                    transition: "all 0.3s ease",
                    animation: isBurning ? "burnGlow 1.2s ease forwards" : "none",
                  }}>
                    {isBurning && (
                      <div style={{
                        position: "absolute", top: "50%", left: 0, height: 2,
                        transform: "translateY(-50%)",
                        background: `linear-gradient(90deg, ${NEON_TEAL}, ${NEON_PURPLE})`,
                        boxShadow: `0 0 12px ${NEON_TEAL}, 0 0 24px ${NEON_TEAL}66`,
                        animation: "burnThrough 1s ease forwards",
                        borderRadius: 2, zIndex: 5,
                      }} />
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, opacity: isBurning ? 0.4 : 1, transition: "opacity 0.8s ease 0.3s" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 15, fontFamily: DISPLAY, fontWeight: 600, color: WHITE }}>{item.city}</span>
                          <span style={{
                            fontSize: 7, fontFamily: MONO, fontWeight: 500, letterSpacing: "1.5px",
                            padding: "2px 6px", borderRadius: 4,
                            color: PRIORITY_COLORS[item.priority] || DIM,
                            border: `1px solid ${(PRIORITY_COLORS[item.priority] || DIM)}33`,
                            background: `${(PRIORITY_COLORS[item.priority] || DIM)}0a`,
                          }}>{PRIORITY_LABELS[item.priority] || "—"}</span>
                        </div>
                        <div style={{ fontSize: 10, fontFamily: MONO, color: DIM, marginBottom: 6 }}>
                          {item.country}{item.targetYear ? ` · ${item.targetYear}` : ""}
                        </div>
                        <div style={{ fontSize: 12, fontFamily: BODY, color: MID, lineHeight: 1.5, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{item.why}</div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
                        <button onClick={() => handleCheckOff(item)} disabled={isBurning} title="Mark as visited" style={{
                          width: 28, height: 28, borderRadius: "50%", background: "transparent",
                          border: `1.5px solid ${NEON_TEAL}35`, cursor: isBurning ? "default" : "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          transition: "all 0.2s", color: NEON_TEAL, fontSize: 12,
                        }}
                        onMouseEnter={e => { if (!isBurning) { e.currentTarget.style.borderColor = NEON_TEAL; e.currentTarget.style.boxShadow = `0 0 12px ${NEON_TEAL}33`; }}}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = `${NEON_TEAL}35`; e.currentTarget.style.boxShadow = "none"; }}>✓</button>
                        <button onClick={() => { setEditItem(item); setShowAdd(true); }} title="Edit" style={{
                          width: 28, height: 28, borderRadius: 6, background: "transparent",
                          border: `1px solid ${BORDER}`, cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: DIM, fontSize: 10,
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = DIM; e.currentTarget.style.color = MID; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = DIM; }}>✎</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {completed.length > 0 && (
            <div>
              <div style={{ fontSize: 8, fontFamily: MONO, color: DIM, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 10, paddingLeft: 4 }}>Been There</div>
              {completed.map(item => (
                <div key={item.id} style={{
                  padding: "12px 16px", marginBottom: 6,
                  background: `${NEON_TEAL}04`, border: `1px solid ${NEON_TEAL}10`,
                  borderRadius: 10, position: "relative", overflow: "hidden",
                }}>
                  <div style={{
                    position: "absolute", top: "50%", left: 0, width: "100%", height: 1.5,
                    transform: "translateY(-50%)",
                    background: `linear-gradient(90deg, ${NEON_TEAL}50, ${NEON_PURPLE}50, ${NEON_TEAL}50)`,
                    opacity: 0.3, zIndex: 5,
                  }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", opacity: 0.5 }}>
                    <div>
                      <span style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: NEON_TEAL }}>{item.city}</span>
                      <span style={{ fontSize: 10, fontFamily: MONO, color: DIM, marginLeft: 8 }}>{item.country}</span>
                    </div>
                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                      {item.doneDate && <span style={{ fontSize: 9, fontFamily: MONO, color: `${NEON_TEAL}66` }}>{fmtShort(item.doneDate)}</span>}
                      <button onClick={() => handleUncheck(item)} title="Undo" style={{
                        width: 22, height: 22, borderRadius: "50%", background: `${NEON_TEAL}15`,
                        border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                        color: NEON_TEAL, fontSize: 10, transition: "all 0.2s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = `${NEON_TEAL}25`}
                      onMouseLeave={e => e.currentTarget.style.background = `${NEON_TEAL}15`}>↩</button>
                      <button onClick={() => handleDelete(item.id)} title="Delete" style={{
                        width: 22, height: 22, borderRadius: "50%", background: "transparent",
                        border: `1px solid ${RED}20`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                        color: `${RED}66`, fontSize: 9, transition: "all 0.2s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = `${RED}0a`; e.currentTarget.style.color = RED; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = `${RED}66`; }}>✕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {items.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px 20px" }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>✦</div>
              <div style={{ fontSize: 13, fontFamily: BODY, color: DIM }}>Your bucket list is empty</div>
              <div style={{ fontSize: 11, fontFamily: MONO, color: `${DIM}88`, marginTop: 4 }}>Add a dream destination to get started</div>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div style={{ padding: "12px 22px", borderTop: `1px solid ${BORDER}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 9, fontFamily: MONO, color: DIM, letterSpacing: "1px" }}>PROGRESS</span>
            <span style={{ fontSize: 9, fontFamily: MONO, color: NEON_TEAL }}>{items.length > 0 ? Math.round((completed.length / items.length) * 100) : 0}%</span>
          </div>
          <div style={{ height: 3, background: BORDER, borderRadius: 2, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 2, transition: "width 0.6s ease",
              width: items.length > 0 ? `${(completed.length / items.length) * 100}%` : "0%",
              background: `linear-gradient(90deg, ${NEON_TEAL}, ${NEON_PURPLE})`,
              boxShadow: `0 0 8px ${NEON_TEAL}44`,
            }} />
          </div>
        </div>
      </div>

      {showAdd && (
        <BucketItemForm
          item={editItem}
          onSave={handleSave}
          onClose={() => { setShowAdd(false); setEditItem(null); }}
        />
      )}
      {checkingOff && (
        <TravelForm
          travel={{
            city: checkingOff.city,
            country: checkingOff.country,
            to: `${checkingOff.city}, ${checkingOff.country}`,
            countryCode: checkingOff.countryCode || "",
            from: "", startDate: "", endDate: "", notes: "", photos: [],
          }}
          onSave={handleCheckOffSave}
          onClose={() => setCheckingOff(null)}
        />
      )}
    </>
  );
}

// ════════════════════ BUCKET ITEM FORM ════════════════════
function BucketItemForm({ item, onSave, onClose }) {
  const { NEON_TEAL, NEON_PURPLE, BG, CARD, BORDER, DIM, WHITE, MONO, DISPLAY } = useTheme();
  const PRIORITY_COLORS = { 1: "#ff3366", 2: "#ffaa00", 3: NEON_TEAL };
  const [form, setForm] = useState(item || { city: "", country: "", coords: null, why: "", targetYear: "", priority: 2, done: false, doneDate: null });
  const inp = { width: "100%", padding: "9px 12px", background: BG, border: `1px solid ${BORDER}`, borderRadius: 6, color: WHITE, fontSize: 12, fontFamily: MONO, outline: "none", transition: "border-color 0.2s", boxSizing: "border-box" };
  const lbl = { fontSize: 9, fontFamily: MONO, color: DIM, textTransform: "uppercase", letterSpacing: "2px", marginBottom: 5, display: "block" };
  const foc = e => e.target.style.borderColor = `${NEON_TEAL}55`;
  const blr = e => e.target.style.borderColor = BORDER;

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 110, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.7)", backdropFilter: "blur(12px)" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "88%", maxWidth: 360, background: CARD, border: `1px solid ${NEON_TEAL}18`, borderRadius: 14, animation: "slideUp 0.25s ease" }}>
        <div style={{ height: 2, background: `linear-gradient(90deg, ${NEON_TEAL}, ${NEON_PURPLE})`, borderRadius: "14px 14px 0 0" }} />
        <div style={{ padding: "20px 24px" }}>
          <div style={{ fontSize: 16, fontFamily: DISPLAY, fontWeight: 700, color: WHITE, marginBottom: 18 }}>{item ? "Edit Dream" : "New Dream"}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}><label style={lbl}>City</label><input style={inp} value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Santorini" onFocus={foc} onBlur={blr} /></div>
              <div style={{ flex: 1 }}><label style={lbl}>Country</label><input style={inp} value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} placeholder="Greece" onFocus={foc} onBlur={blr} /></div>
            </div>
            <div><label style={lbl}>Why I want to go</label><textarea style={{ ...inp, minHeight: 56, resize: "vertical" }} value={form.why} onChange={e => setForm({ ...form, why: e.target.value })} placeholder="The dream..." onFocus={foc} onBlur={blr} /></div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={lbl}>Target Year</label>
                <input type="number" style={inp} value={form.targetYear} onChange={e => setForm({ ...form, targetYear: parseInt(e.target.value) || "" })} placeholder="2026" onFocus={foc} onBlur={blr} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={lbl}>Priority</label>
                <div style={{ display: "flex", gap: 4 }}>
                  {[1, 2, 3].map(p => (
                    <button key={p} onClick={() => setForm({ ...form, priority: p })} style={{
                      flex: 1, padding: "8px 0", borderRadius: 6, fontSize: 9, fontFamily: MONO,
                      fontWeight: 500, letterSpacing: "1px", cursor: "pointer", transition: "all 0.15s",
                      background: form.priority === p ? `${PRIORITY_COLORS[p]}15` : "transparent",
                      border: `1px solid ${form.priority === p ? PRIORITY_COLORS[p] + "55" : BORDER}`,
                      color: form.priority === p ? PRIORITY_COLORS[p] : DIM,
                    }}>{PRIORITY_LABELS[p]}</button>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={() => onSave({ ...form, id: form.id || null })} style={{
              width: "100%", padding: "10px 0",
              background: `linear-gradient(135deg, ${NEON_TEAL}15, ${NEON_PURPLE}15)`,
              border: `1px solid ${NEON_TEAL}35`, borderRadius: 8, color: NEON_TEAL, fontSize: 12,
              fontFamily: MONO, fontWeight: 500, cursor: "pointer", letterSpacing: "2px", transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.target.style.boxShadow = `0 0 20px ${NEON_TEAL}25`; e.target.style.borderColor = NEON_TEAL; }}
            onMouseLeave={e => { e.target.style.boxShadow = "none"; e.target.style.borderColor = `${NEON_TEAL}35`; }}
            >{item ? "SAVE" : "ADD TO LIST"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
