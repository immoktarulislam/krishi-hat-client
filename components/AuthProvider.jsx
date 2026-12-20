'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { clearToken, getToken, refreshToken } from '@/lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { data: session, isPending } = authClient.useSession();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const bootstrappedFor = useRef(null);

  useEffect(() => {
    if (isPending) return;
    const sessionEmail = session?.user?.email;
    if (!sessionEmail) {
      bootstrappedFor.current = null;
      clearToken();
      setUser(null);
      setLoading(false);
      setReady(true);
      return;
    }
    if (bootstrappedFor.current === sessionEmail && getToken()) {
      setLoading(false);
      return;
    }
    bootstrappedFor.current = sessionEmail;
    let alive = true;
    (async () => {
      try {
        const dbUser = await refreshToken();
        if (!alive) return;
        setUser(dbUser);
      } catch {
        if (!alive) return;
        setUser(session?.user ? { ...session.user, role: session.user.role || 'user' } : null);
      } finally {
        if (alive) {
          setLoading(false);
          setReady(true);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [isPending, session?.user?.email]);

  const refreshUser = async () => {
    try {
      const dbUser = await refreshToken();
      setUser(dbUser);
      bootstrappedFor.current = dbUser.email;
      return dbUser;
    } catch {
      return null;
    }
  };

  const logout = async () => {
    try {
      await authClient.signOut();
    } catch {
      /* ignore */
    }
    clearToken();
    bootstrappedFor.current = null;
    setUser(null);
    toast.success('Logged out successfully');
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, ready, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
