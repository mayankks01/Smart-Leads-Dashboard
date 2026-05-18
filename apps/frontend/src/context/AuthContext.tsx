import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { AuthUser } from '../types';

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role?: 'admin' | 'sales' }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const userStorageKey = 'lead-dashboard-user';
const tokenStorageKey = 'lead-dashboard-token';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem(userStorageKey);
    return stored ? (JSON.parse(stored) as AuthUser) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(tokenStorageKey));
  const [loading, setLoading] = useState(true);

  const persistSession = (nextUser: AuthUser, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(userStorageKey, JSON.stringify(nextUser));
    localStorage.setItem(tokenStorageKey, nextToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(userStorageKey);
    localStorage.removeItem(tokenStorageKey);
  };

  const refreshUser = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data.user);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshUser();
  }, []);

  useEffect(() => {
    const handleAuthChange = () => {
      const storedUser = localStorage.getItem(userStorageKey);
      const storedToken = localStorage.getItem(tokenStorageKey);
      setUser(storedUser ? (JSON.parse(storedUser) as AuthUser) : null);
      setToken(storedToken);
    };

    window.addEventListener('lead-dashboard-auth-changed', handleAuthChange);
    return () => window.removeEventListener('lead-dashboard-auth-changed', handleAuthChange);
  }, []);

  const login = async (payload: { email: string; password: string }) => {
    const response = await api.post('/auth/login', payload);
    persistSession(response.data.data.user, response.data.data.token);
  };

  const register = async (payload: { name: string; email: string; password: string; role?: 'admin' | 'sales' }) => {
    const response = await api.post('/auth/register', payload);
    persistSession(response.data.data.user, response.data.data.token);
  };

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, loading, isAuthenticated: Boolean(user && token), login, register, logout, refreshUser }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};
