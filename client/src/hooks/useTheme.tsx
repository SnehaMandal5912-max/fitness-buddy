import { createContext, useContext, useState, type ReactNode } from 'react';

const Ctx = createContext<{ dark: boolean; setDark: (v: boolean) => void }>(null!);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, set] = useState(() => document.documentElement.classList.contains('dark'));
  const setDark = (v: boolean) => {
    set(v);
    document.documentElement.classList.toggle('dark', v);
    try { localStorage.setItem('fb-theme', v ? 'dark' : 'light'); } catch { /* storage blocked */ }
  };
  return <Ctx.Provider value={{ dark, setDark }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
