import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const themes = ['dark', 'light', 'white'];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('fraudguard-theme');
      return themes.includes(saved) ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('fraudguard-theme', theme); } catch { /* Storage may be unavailable. */ }
  }, [theme]);

  const value = useMemo(() => ({
    theme,
    cycleTheme: () => setTheme(current => themes[(themes.indexOf(current) + 1) % themes.length]),
  }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
