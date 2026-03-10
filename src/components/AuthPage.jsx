import { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";

export default function AuthPage({ onLogin }) {
  const { NEON_TEAL, NEON_PURPLE, BG, CARD, BORDER, DIM, MID, WHITE, MONO, DISPLAY, glowT, glowTs } = useTheme();
  const [tab, setTab] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputStyle = {
    width: "100%", padding: "11px 14px", background: BG, border: `1px solid ${BORDER}`,
    borderRadius: 8, color: WHITE, fontSize: 13, fontFamily: MONO, outline: "none",
    boxSizing: "border-box", transition: "border-color 0.2s",
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body = tab === "login" ? { email, password } : { email, password, name };
      const res = await fetch(`/api/auth/${tab}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong"); return; }
      onLogin(data);
    } catch {
      setError("Network error — is the server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100vw", height: "100vh", background: BG, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder { color: ${DIM}; }
        input:focus { border-color: ${NEON_TEAL}60 !important; box-shadow: 0 0 0 2px ${NEON_TEAL}12; }
      `}</style>

      {/* Logo */}
      <div style={{ marginBottom: 36, textAlign: "center" }}>
        <div style={{ fontSize: 26, fontFamily: DISPLAY, fontWeight: 800, color: NEON_TEAL, textShadow: glowT, letterSpacing: "6px" }}>DRIFT</div>
        <div style={{ fontSize: 8, fontFamily: MONO, color: DIM, letterSpacing: "3px", marginTop: 4 }}>TRAVEL · LOG</div>
      </div>

      {/* Card */}
      <div style={{ width: 340, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "28px 28px 24px", animation: "fadeIn 0.25s ease", boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, background: BG, borderRadius: 8, padding: 3, marginBottom: 24, border: `1px solid ${BORDER}` }}>
          {["login", "register"].map(t => (
            <button key={t} onClick={() => { setTab(t); setError(""); }} style={{ flex: 1, padding: "8px 0", fontSize: 10, fontFamily: MONO, fontWeight: 500, color: tab === t ? NEON_TEAL : DIM, background: tab === t ? `${NEON_TEAL}0d` : "transparent", border: "none", borderRadius: 6, cursor: "pointer", textTransform: "uppercase", letterSpacing: "2px", textShadow: tab === t ? glowTs : "none", transition: "all 0.15s" }}>
              {t}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {tab === "register" && (
            <input
              type="text" placeholder="Name (optional)" value={name}
              onChange={e => setName(e.target.value)}
              style={inputStyle}
            />
          )}
          <input
            type="email" placeholder="Email" value={email} required
            onChange={e => setEmail(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password" placeholder="Password" value={password} required
            onChange={e => setPassword(e.target.value)}
            style={inputStyle}
          />

          {error && (
            <div style={{ fontSize: 11, fontFamily: MONO, color: "#e84040", padding: "8px 10px", background: "#e8404012", border: "1px solid #e8404030", borderRadius: 6 }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{ marginTop: 4, padding: "12px 0", background: `${NEON_TEAL}15`, border: `1px solid ${NEON_TEAL}35`, borderRadius: 8, color: loading ? DIM : NEON_TEAL, fontSize: 11, fontFamily: MONO, fontWeight: 500, letterSpacing: "2px", cursor: loading ? "default" : "pointer", textTransform: "uppercase", textShadow: loading ? "none" : glowTs, transition: "all 0.2s" }}
            onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = `${NEON_TEAL}22`; e.currentTarget.style.boxShadow = `0 0 16px ${NEON_TEAL}20`; } }}
            onMouseLeave={e => { e.currentTarget.style.background = `${NEON_TEAL}15`; e.currentTarget.style.boxShadow = "none"; }}>
            {loading ? "…" : tab === "login" ? "Log In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
