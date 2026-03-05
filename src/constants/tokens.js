export const NEON_TEAL = "#00ffd5";
export const NEON_PURPLE = "#b14dff";
export const BG = "#000000";
export const CARD = "#0d0d12";
export const BORDER = "#161620";
export const DIM = "#444455";
export const MID = "#888899";
export const LIGHT = "#ccccdd";
export const WHITE = "#eeeef4";
export const RED = "#ff2255";

export const glowT = `0 0 6px ${NEON_TEAL}, 0 0 18px ${NEON_TEAL}55`;
export const glowP = `0 0 6px ${NEON_PURPLE}, 0 0 18px ${NEON_PURPLE}55`;
export const glowTs = `0 0 4px ${NEON_TEAL}55`;

export const MONO = "'DM Mono', monospace";
export const DISPLAY = "'Syne', sans-serif";
export const BODY = "'Outfit', sans-serif";

export const loadFonts = () => {
  if (!document.head.querySelector('link[href*="Syne"]')) {
    const l = document.createElement("link");
    l.href = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;600;700;800&family=Outfit:wght@300;400;500;600&display=swap";
    l.rel = "stylesheet";
    document.head.appendChild(l);
  }
};
