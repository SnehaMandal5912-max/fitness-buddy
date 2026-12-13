import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, setOnExpired, token } from '../services/api';
import { iso } from '../services/dates';
import type { Profile, Settings, User } from '../types';

interface Auth {
  user: User | null; profile: Profile | null; settings: Settings | null; loading: boolean; error: string;
  signIn: (mode: 'login' | 'register', email: string, password: string) => Promise<void>;
  logout: () => void;
  saveProfile: (p: Profile) => Promise<void>;
  saveSettings: (s: Settings) => Promise<void>;
}
const Ctx = createContext<Auth>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(Boolean(token.get()));
  const [error, setError] = useState('');

  const logout = useCallback(() => { token.set(null); setUser(null); setProfile(null); setSettings(null); }, []);
  const load = useCallback(async () => {
    const data = await api.get<{ profile: Profile | null; settings: Settings }>('/profile');
    setProfile(data.profile); setSettings(data.settings);
  }, []);

  useEffect(() => {
    setOnExpired(logout);
    if (!token.get()) return;
    (async () => {
      try {
        const me = await api.get<{ user: User }>('/auth/me');
        await load();
        setUser(me.user);
      } catch (e: any) {
        if (token.get()) setError(e.message);
      } finally { setLoading(false); }
    })();
  }, [load, logout]);

  const signIn: Auth['signIn'] = async (mode, email, password) => {
    const res = await api.post<{ token: string; user: User }>(`/auth/${mode}`, { email, password });
    token.set(res.token);
    await load();
    setUser(res.user);
  };
  const saveProfile = async (p: Profile) => setProfile((await api.put<{ profile: Profile }>(`/profile?date=${iso()}`, p)).profile);
  const saveSettings = async (s: Settings) => setSettings((await api.put<{ settings: Settings }>('/settings', s)).settings);

  return <Ctx.Provider value={{ user, profile, settings, loading, error, signIn, logout, saveProfile, saveSettings }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
