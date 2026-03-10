const MONO = "'DM Mono', monospace";
const DISPLAY = "'Syne', sans-serif";
const BODY = "'Outfit', sans-serif";

export const DARK_THEME = {
  NEON_TEAL: "#f5a623",
  NEON_PURPLE: "#e8622a",
  BG: "#0a0806",
  CARD: "#111009",
  BORDER: "#1e1a0f",
  DIM: "#4a3f28",
  MID: "#8a7355",
  LIGHT: "#c8b898",
  WHITE: "#f2e8d8",
  RED: "#e84040",
  glowT: "0 0 6px #f5a623, 0 0 18px #f5a62355",
  glowP: "0 0 6px #e8622a, 0 0 18px #e8622a55",
  glowTs: "0 0 4px #f5a62355",
  MONO,
  DISPLAY,
  BODY,
};

export const LIGHT_THEME = {
  NEON_TEAL: "#b86400",   // deep amber — primary
  NEON_PURPLE: "#b53a15", // deep burnt sienna — accent
  BG: "#faf4e6",
  CARD: "#f0e6d0",
  BORDER: "#d8c49e",
  DIM: "#8a7252",
  MID: "#5a4028",
  LIGHT: "#2a1808",
  WHITE: "#1a0e06",
  RED: "#cc2020",
  glowT: "",
  glowP: "",
  glowTs: "",
  MONO,
  DISPLAY,
  BODY,
};

// Keep individual exports for loadFonts (unchanged) and any legacy use
export const loadFonts = () => {
  if (!document.head.querySelector('link[href*="Syne"]')) {
    const l = document.createElement("link");
    l.href = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;600;700;800&family=Outfit:wght@300;400;500;600&display=swap";
    l.rel = "stylesheet";
    document.head.appendChild(l);
  }
};
