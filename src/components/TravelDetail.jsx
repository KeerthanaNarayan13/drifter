import { NEON_TEAL, NEON_PURPLE, CARD, BORDER, DIM, LIGHT, WHITE, RED, MONO, DISPLAY, BODY } from "../constants/tokens";
import { fmtDate } from "../utils/dates";

export default function TravelDetail({ travel, onClose, onEdit, onDelete }) {
  if (!travel) return null;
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
          {travel.photos?.length > 0 && (
            <div style={{ display: "flex", gap: 6, marginBottom: 18, overflowX: "auto" }}>
              {travel.photos.map((p, i) => (
                <div key={i} style={{ minWidth: travel.photos.length === 1 ? "100%" : 190, height: 130, borderRadius: 8, overflow: "hidden", border: `1px solid ${BORDER}`, flexShrink: 0 }}>
                  <img src={p} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
              ))}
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
