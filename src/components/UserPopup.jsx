import { useTheme } from "../contexts/ThemeContext";

export default function UserPopup({ user, onClose, onLogout }) {
  const { NEON_TEAL, CARD, BORDER, DIM, LIGHT, RED, MONO } = useTheme();
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 90 }}>
      <div onClick={e => e.stopPropagation()} style={{ position: "absolute", top: 54, right: 14, width: 190, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 5, boxShadow: "0 16px 50px rgba(0,0,0,0.8)", animation: "slideUp 0.15s ease" }}>
        {user && (
          <>
            <div style={{ padding: "10px 14px 8px" }}>
              <div style={{ fontSize: 12, fontFamily: MONO, color: LIGHT }}>{user.name || "—"}</div>
              <div style={{ fontSize: 10, fontFamily: MONO, color: DIM, marginTop: 2 }}>{user.email}</div>
            </div>
            <div style={{ height: 1, background: BORDER, margin: "3px 0" }} />
          </>
        )}
        {["Settings", "Export Data", "About"].map(item => (
          <div key={item} style={{ padding: "10px 14px", fontSize: 12, fontFamily: MONO, color: LIGHT, cursor: "pointer", borderRadius: 5, transition: "all 0.12s" }}
            onMouseEnter={e => { e.target.style.background = `${NEON_TEAL}0a`; e.target.style.color = NEON_TEAL; }}
            onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = LIGHT; }}>{item}</div>
        ))}
        <div style={{ height: 1, background: BORDER, margin: "3px 0" }} />
        <div style={{ padding: "10px 14px", fontSize: 12, fontFamily: MONO, color: RED, cursor: "pointer", borderRadius: 5 }}
          onMouseEnter={e => e.target.style.background = `${RED}0a`}
          onMouseLeave={e => e.target.style.background = "transparent"}
          onClick={onLogout}>Log Out</div>
      </div>
    </div>
  );
}
