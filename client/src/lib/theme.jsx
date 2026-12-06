import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(['light', () => {}]);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('codexus_theme') || 'light'; } catch { return 'light'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('codexus_theme', theme); } catch { /* storage unavailable */ }
  }, [theme]);
  const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  return <ThemeContext.Provider value={[theme, toggle]}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
