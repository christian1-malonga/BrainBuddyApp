import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, tokens, type Student } from './api';

interface AuthValue {
  user: Student | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; first_name: string; last_name: string }) => Promise<void>;
  logout: () => void;
  setUser: (user: Student) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Student | null>(null);
  const [loading, setLoading] = useState(Boolean(tokens.get()));

  useEffect(() => {
    if (!tokens.get()) return;
    api<Student>('/auth/me/').then(setUser).catch(() => tokens.clear()).finally(() => setLoading(false));
  }, []);

  const start = (data: { access: string; refresh: string; user: Student }) => {
    tokens.set({ access: data.access, refresh: data.refresh });
    setUser(data.user);
  };

  const login = useCallback(async (email: string, password: string) => {
    start(await api('/auth/login/', { method: 'POST', body: { email, password } }));
  }, []);

  const register = useCallback(async (body: { email: string; password: string; first_name: string; last_name: string }) => {
    start(await api('/auth/register/', { method: 'POST', body }));
  }, []);

  const logout = useCallback(() => { tokens.clear(); setUser(null); }, []);

  return <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
