import { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { fmtDate } from "../utils/dates";

export default function TravelDetail({ travel, onClose, onEdit, onDelete }) {
  const { NEON_TEAL, NEON_PURPLE, CARD, BORDER, DIM, LIGHT, WHITE, RED, MONO, DISPLAY, BODY } = useTheme();
  const [photoIdx, setPhotoIdx] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [dir, setDir] = useState(1);
  if (!travel) return null;
  const photos = (travel.photos || []).map(p => typeof p === "string" ? { src: p, caption: "" } : p);
  const navigate = (d) => { setDir(d); setAnimKey(k => k + 1); setPhotoIdx(i => (i + d + photos.length) % photos.length); };
  const goTo = (newIdx) => { if (newIdx === photoIdx) return; setDir(newIdx > photoIdx ? 1 : -1); setAnimKey(k => k + 1); setPhotoIdx(newIdx); };
  const prevIdx = (photoIdx - 1 + photos.length) % photos.length;
  const nextIdx = (photoIdx + 1) % photos.length;
  const multi = photos.length > 1;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.88)", backdropFilter: "blur(24px)", animation: "fadeIn 0.2s ease" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "92%", maxWidth: 500, maxHeight: "85vh", overflowY: "auto", background: CARD, border: `1px solid ${NEON_TEAL}18`, borderRadius: 14, animation: "slideUp 0.25s ease" }}>
        <div style={{ height: 2, borderRadius: "14px 14px 0 0", background: `linear-gradient(90deg, ${NEON_TEAL}, ${NEON_PURPLE}, ${NEON_TEAL})`, backgroundSize: "200% 100%", animation: "shimmer 3s linear infinite" }} />
        <div style={{ padding: "22px 26px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 9, fontFamily: MONO, color: NEON_PURPLE, textTransform: "uppercase", letterSpacing: "2.5px", marginBottom: 5, textShadow: `0 0 8px ${NEON_PURPLE}55` }}>
                {fmtDate(travel.startDate)} → {fmtDate(travel.endDate)}
              </div>
              <div style={{ fontSize: 24, fontFamily: DISPLAY, fontWeight: 700, color: WHITE, lineHeight: 1.1 }}>{travel.city}</div>
              <div style={{ fontSize: 11, fontFamily: MONO, color: DIM, marginTop: 4 }}>from {travel.from}</div>
            </div>
            <button onClick={onClose} style={{ width: 30, height: 30, background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 6, color: DIM, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s" }}
              onMouseEnter={e => { e.target.style.borderColor = NEON_TEAL; e.target.style.color = NEON_TEAL; }}
              onMouseLeave={e => { e.target.style.borderColor = BORDER; e.target.style.color = DIM; }}>✕</button>
          </div>
          {photos.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <style>{`
                @keyframes spinFromRight {
                  from { transform: perspective(800px) translateX(58%) rotateY(-72deg) scale(0.52); opacity: 0; filter: brightness(0.4); }
                  to   { transform: perspective(800px) translateX(0)   rotateY(0deg)   scale(1);    opacity: 1; filter: brightness(1); }
                }
                @keyframes spinFromLeft {
                  from { transform: perspective(800px) translateX(-58%) rotateY(72deg) scale(0.52); opacity: 0; filter: brightness(0.4); }
                  to   { transform: perspective(800px) translateX(0)    rotateY(0deg)  scale(1);    opacity: 1; filter: brightness(1); }
                }
              `}</style>
              <div style={{ position: "relative", height: 210, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {/* Prev photo — clickable left wing */}
                {multi && (
                  <div onClick={() => navigate(-1)}
                    onMouseEnter={e => { e.currentTarget.style.opacity = "0.68"; e.currentTarget.style.filter = "brightness(0.72)"; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = "0.38"; e.currentTarget.style.filter = "brightness(0.48)"; }}
                    style={{ position: "absolute", left: 0, width: "52%", height: "78%",
                      transform: "perspective(800px) translateX(-5%) rotateY(42deg) scale(0.8)",
                      transformOrigin: "right center",
                      opacity: 0.38, filter: "brightness(0.48)",
                      borderRadius: 8, overflow: "hidden", cursor: "pointer", zIndex: 1,
                      transition: "opacity 0.22s, filter 0.22s" }}>
                    <img src={photos[prevIdx].src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", paddingLeft: 10 }}>
                      <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 22, textShadow: "0 1px 6px rgba(0,0,0,0.9)" }}>‹</span>
                    </div>
                  </div>
                )}
                {/* Current photo — center, large, with spin animation */}
                <div key={animKey} style={{
                  position: "relative", width: multi ? "62%" : "100%", height: "100%",
                  borderRadius: 10, overflow: "hidden", zIndex: 2,
                  boxShadow: `0 12px 44px rgba(0,0,0,0.7), 0 0 0 1px ${NEON_TEAL}20`,
                  animation: animKey > 0
                    ? `${dir > 0 ? "spinFromRight" : "spinFromLeft"} 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards`
                    : "none" }}>
                  <img src={photos[photoIdx].src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                {/* Next photo — clickable right wing */}
                {multi && (
                  <div onClick={() => navigate(1)}
                    onMouseEnter={e => { e.currentTarget.style.opacity = "0.68"; e.currentTarget.style.filter = "brightness(0.72)"; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = "0.38"; e.currentTarget.style.filter = "brightness(0.48)"; }}
                    style={{ position: "absolute", right: 0, width: "52%", height: "78%",
                      transform: "perspective(800px) translateX(5%) rotateY(-42deg) scale(0.8)",
                      transformOrigin: "left center",
                      opacity: 0.38, filter: "brightness(0.48)",
                      borderRadius: 8, overflow: "hidden", cursor: "pointer", zIndex: 1,
                      transition: "opacity 0.22s, filter 0.22s" }}>
                    <img src={photos[nextIdx].src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 10 }}>
                      <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 22, textShadow: "0 1px 6px rgba(0,0,0,0.9)" }}>›</span>
                    </div>
                  </div>
                )}
              </div>
              {/* Dot indicators */}
              {multi && (
                <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 10 }}>
                  {photos.map((_, i) => (
                    <div key={i} onClick={() => goTo(i)} style={{
                      width: i === photoIdx ? 18 : 5, height: 5, borderRadius: 3,
                      background: i === photoIdx ? NEON_TEAL : `${NEON_TEAL}28`,
                      cursor: "pointer", transition: "all 0.3s ease" }} />
                  ))}
                </div>
              )}
              {/* Caption */}
              {photos[photoIdx].caption && (
                <div style={{ fontSize: 11, fontFamily: MONO, color: DIM, marginTop: 8, fontStyle: "italic", textAlign: "center" }}>
                  {photos[photoIdx].caption}
                </div>
              )}
            </div>
          )}
          <div style={{ fontSize: 14, fontFamily: BODY, color: LIGHT, lineHeight: 1.7, marginBottom: 22 }}>{travel.notes}</div>
          <div style={{ display: "flex", gap: 6, borderTop: `1px solid ${BORDER}`, paddingTop: 14 }}>
            {[{ label: "EDIT", color: NEON_TEAL, fn: () => onEdit(travel) }, { label: "DELETE", color: RED, fn: () => onDelete(travel.id) }].map(({ label, color, fn }) => (
              <button key={label} onClick={fn} style={{ flex: 1, padding: "9px 0", background: "transparent", border: `1px solid ${color}25`, borderRadius: 6, color, fontSize: 11, fontFamily: MONO, fontWeight: 500, cursor: "pointer", letterSpacing: "1.5px", transition: "all 0.2s" }}
                onMouseEnter={e => { e.target.style.background = `${color}0c`; e.target.style.boxShadow = `0 0 14px ${color}18`; }}
                onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.boxShadow = "none"; }}>{label}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
