import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const themes = ['dark', 'light', 'white'];
const themePreferenceKey = 'fraudguard-theme';
const themeDefaultVersionKey = 'fraudguard-theme-default-v2';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(themePreferenceKey);
      const hasWhiteDefault = localStorage.getItem(themeDefaultVersionKey) === '1';
      // Existing installs persisted dark as the old default, so move those to white once.
      if (!hasWhiteDefault && saved === 'dark') return 'white';
      return themes.includes(saved) ? saved : 'white';
    } catch {
      return 'white';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(themePreferenceKey, theme);
      localStorage.setItem(themeDefaultVersionKey, '1');
    } catch { /* Storage may be unavailable. */ }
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
