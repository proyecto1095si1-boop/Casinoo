import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CreditBalance, PublicUser } from '@premium/shared-types';
import { api } from './api';

interface AuthContextValue {
  user: PublicUser | null;
  balance: CreditBalance | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshBalance: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [balance, setBalance] = useState<CreditBalance | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshBalance = useCallback(async () => {
    const nextBalance = await api.balance();
    setBalance(nextBalance);
  }, []);

  useEffect(() => {
    let active = true;
    api.me()
      .then(async (me) => {
        if (!active) return;
        setUser(me);
        setBalance(await api.balance());
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setBalance(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login(email, password);
    setUser(result.user);
    setBalance(await api.balance());
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const result = await api.register(email, password);
    setUser(result.user);
    setBalance(await api.balance());
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
    setBalance(null);
  }, []);

  const value = useMemo(() => ({ user, balance, loading, login, register, logout, refreshBalance }), [user, balance, loading, login, register, logout, refreshBalance]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
