import { createContext, useContext, useState } from "react";
import { DARK_THEME, LIGHT_THEME } from "../constants/tokens";

const ThemeContext = createContext(DARK_THEME);

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);
  const value = {
    ...(isDark ? DARK_THEME : LIGHT_THEME),
    isDark,
    toggleTheme: () => setIsDark(d => !d),
  };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
