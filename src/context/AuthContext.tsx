'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CurrentUser } from '@/lib/types';
import { getCurrentUser, clearStoredToken } from '@/lib/api';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

interface AuthContextValue {
  user: CurrentUser | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((u) => setUser(u))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(async () => {
    clearStoredToken();
    setUser(null);
    try {
      await fetch(`${BASE}/api/auth/logout`, { method: 'POST', credentials: 'include' });
    } catch { /* ignore */ }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
