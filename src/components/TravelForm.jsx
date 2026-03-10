import { useState, useEffect, useRef } from "react";
import { useTheme } from "../contexts/ThemeContext";

export default function TravelForm({ travel, onSave, onClose }) {
  const { NEON_TEAL, NEON_PURPLE, BG, CARD, BORDER, DIM, WHITE, MONO, DISPLAY } = useTheme();
  const isEdit = travel && travel.id;
  const hasCoords = travel && travel._clickedCoords;
  const [form, setForm] = useState(travel ? { ...travel, photos: (travel.photos || []).map(p => typeof p === "string" ? { src: p, caption: "" } : p) } : { from: "", to: "", city: "", countryCode: "", startDate: "", endDate: "", notes: "", photos: [] });
  const [geoStatus, setGeoStatus] = useState(hasCoords ? "loading" : "idle");
  const fileInputRef = useRef(null);
  const inp = { width: "100%", padding: "9px 12px", background: BG, border: `1px solid ${BORDER}`, borderRadius: 6, color: WHITE, fontSize: 12, fontFamily: MONO, outline: "none", transition: "border-color 0.2s", boxSizing: "border-box" };
  const lbl = { fontSize: 9, fontFamily: MONO, color: DIM, textTransform: "uppercase", letterSpacing: "2px", marginBottom: 5, display: "block" };
  const foc = e => e.target.style.borderColor = `${NEON_TEAL}55`;
  const blr = e => e.target.style.borderColor = BORDER;

  // Auto-geocode map-click coordinates via Nominatim (OpenStreetMap, no API key needed)
  useEffect(() => {
    if (!hasCoords) return;
    const [lng, lat] = travel._clickedCoords;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=8&accept-language=en`,
          { headers: { "User-Agent": "drift-travel-diary/1.0" } }
        );
        if (cancelled) return;
        const data = await res.json();
        const addr = data.address || {};
        const city = addr.city || addr.state_district || addr.county || addr.state || "";
        const country = addr.country || "";
        const countryCode = (addr.country_code || "").toUpperCase();
        if (!cancelled && city) {
          setForm(prev => ({
            ...prev,
            city,
            countryCode,
            to: `${city}, ${country}`,
            country,
          }));
          setGeoStatus("done");
        } else if (!cancelled) {
          setGeoStatus("error");
        }
      } catch {
        if (!cancelled) setGeoStatus("error");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.88)", backdropFilter: "blur(24px)" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "92%", maxWidth: 420, maxHeight: "85vh", overflowY: "auto", background: CARD, border: `1px solid ${NEON_TEAL}18`, borderRadius: 14, animation: "slideUp 0.25s ease" }}>
        <div style={{ height: 2, background: `linear-gradient(90deg, ${NEON_PURPLE}, ${NEON_TEAL})`, borderRadius: "14px 14px 0 0" }} />
        <div style={{ padding: "22px 26px" }}>
          <div style={{ fontSize: 18, fontFamily: DISPLAY, fontWeight: 700, color: WHITE, marginBottom: hasCoords ? 8 : 22 }}>{isEdit ? "Edit Trip" : "New Trip"}</div>

          {hasCoords && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18, padding: "8px 12px", borderRadius: 8, background: `${NEON_TEAL}08`, border: `1px solid ${NEON_TEAL}15` }}>
              <span style={{ fontSize: 13 }}>📍</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, fontFamily: MONO, color: NEON_TEAL }}>
                  {geoStatus === "loading" ? "Finding location…" : geoStatus === "done" ? "Location found" : "Pinned from map"}
                </div>
                <div style={{ fontSize: 9, fontFamily: MONO, color: DIM, marginTop: 1 }}>
                  {travel._clickedCoords[1].toFixed(2)}°, {travel._clickedCoords[0].toFixed(2)}°
                </div>
              </div>
              {geoStatus === "loading" && (
                <div style={{ width: 14, height: 14, border: `2px solid ${NEON_TEAL}20`, borderTopColor: NEON_TEAL, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              )}
              {geoStatus === "done" && <span style={{ color: NEON_TEAL, fontSize: 14 }}>✓</span>}
            </div>
          )}

          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}><label style={lbl}>From</label><input style={inp} value={form.from} onChange={e => setForm({ ...form, from: e.target.value })} placeholder="London, UK" onFocus={foc} onBlur={blr} /></div>
              <div style={{ flex: 1 }}><label style={lbl}>To</label><input style={{ ...inp, ...(geoStatus === "loading" ? { opacity: 0.5 } : {}) }} value={form.to} onChange={e => setForm({ ...form, to: e.target.value })} placeholder={geoStatus === "loading" ? "Finding…" : "Tokyo, Japan"} onFocus={foc} onBlur={blr} /></div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}><label style={lbl}>City</label><input style={{ ...inp, ...(geoStatus === "loading" ? { opacity: 0.5 } : {}) }} value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder={geoStatus === "loading" ? "Finding…" : "Tokyo"} onFocus={foc} onBlur={blr} /></div>
              <div style={{ flex: 1 }}><label style={lbl}>Code</label><input style={{ ...inp, ...(geoStatus === "loading" ? { opacity: 0.5 } : {}) }} value={form.countryCode} onChange={e => setForm({ ...form, countryCode: e.target.value.toUpperCase() })} placeholder={geoStatus === "loading" ? "…" : "JP"} maxLength={2} onFocus={foc} onBlur={blr} /></div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}><label style={lbl}>Start</label><input type="date" style={{ ...inp, colorScheme: "dark" }} value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} onFocus={foc} onBlur={blr} /></div>
              <div style={{ flex: 1 }}><label style={lbl}>End</label><input type="date" style={{ ...inp, colorScheme: "dark" }} value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} onFocus={foc} onBlur={blr} /></div>
            </div>
            <div><label style={lbl}>Notes</label><textarea style={{ ...inp, minHeight: 72, resize: "vertical" }} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Your travel memories..." onFocus={foc} onBlur={blr} /></div>

            {/* Photos */}
            <div>
              <label style={lbl}>Photos</label>
              <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => {
                const files = Array.from(e.target.files);
                files.forEach(file => {
                  const reader = new FileReader();
                  reader.onload = ev => setForm(prev => ({ ...prev, photos: [...(prev.photos || []), { src: ev.target.result, caption: "" }] }));
                  reader.readAsDataURL(file);
                });
                e.target.value = "";
              }} />
              {(form.photos || []).length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 6 }}>
                  {(form.photos || []).map((photo, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ position: "relative", width: 52, height: 52, flexShrink: 0, borderRadius: 6, overflow: "hidden", border: `1px solid ${BORDER}` }}>
                        <img src={photo.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button onClick={() => setForm(prev => ({ ...prev, photos: prev.photos.filter((_, j) => j !== i) }))}
                          style={{ position: "absolute", top: 2, right: 2, width: 16, height: 16, background: "rgba(0,0,0,0.7)", border: "none", borderRadius: "50%", color: "#fff", fontSize: 9, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>×</button>
                      </div>
                      <input
                        style={{ ...inp, flex: 1, fontSize: 11, padding: "7px 10px" }}
                        placeholder="Add a caption…"
                        value={photo.caption}
                        onChange={e => setForm(prev => ({ ...prev, photos: prev.photos.map((p, j) => j === i ? { ...p, caption: e.target.value } : p) }))}
                        onFocus={foc} onBlur={blr}
                      />
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => fileInputRef.current.click()}
                style={{ width: "100%", padding: "10px 0", background: `${NEON_TEAL}06`, border: `1px dashed ${NEON_TEAL}30`, borderRadius: 6, color: DIM, fontSize: 11, fontFamily: MONO, cursor: "pointer", letterSpacing: "2px", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${NEON_TEAL}60`; e.currentTarget.style.color = NEON_TEAL; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = `${NEON_TEAL}30`; e.currentTarget.style.color = DIM; }}>
                + ADD PHOTOS
              </button>
            </div>

            <button onClick={() => onSave({ ...form, id: form.id || Date.now(), photos: form.photos || [] })} style={{ width: "100%", padding: "11px 0", background: `linear-gradient(135deg, ${NEON_TEAL}15, ${NEON_PURPLE}15)`, border: `1px solid ${NEON_TEAL}35`, borderRadius: 8, color: NEON_TEAL, fontSize: 12, fontFamily: MONO, fontWeight: 500, cursor: "pointer", letterSpacing: "2px", transition: "all 0.2s" }}
              onMouseEnter={e => { e.target.style.boxShadow = `0 0 20px ${NEON_TEAL}25`; e.target.style.borderColor = NEON_TEAL; }}
              onMouseLeave={e => { e.target.style.boxShadow = "none"; e.target.style.borderColor = `${NEON_TEAL}35`; }}>{isEdit ? "SAVE CHANGES" : "ADD TRIP"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
