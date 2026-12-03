import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import * as authRepository from '../../data/authRepository';
import type { UserContext } from '../../domain/entities';

type SessionState = {
  loading: boolean;
  session: Session | null;
  ctx: UserContext | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionState>({ loading: true, session: null, ctx: null, refresh: async () => {}, signOut: async () => {} });
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ctx, setCtx] = useState<UserContext | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCtx = useCallback(async (s: Session | null) => {
    if (!s) {
      setCtx(null);
      return;
    }
    setCtx(await authRepository.fetchContext().catch(() => null));
    authRepository.touchActivity().catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    authRepository.getSession().then(async (s) => {
      if (!alive) return;
      setSession(s);
      await loadCtx(s);
      if (alive) setLoading(false);
    });
    const unsubscribe = authRepository.onAuthChange((s) => {
      setSession(s);
      // diferido: no hacer llamadas a Supabase dentro del callback de auth
      setTimeout(() => loadCtx(s), 0);
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [loadCtx]);

  const refresh = useCallback(async () => {
    await loadCtx(await authRepository.getSession());
  }, [loadCtx]);

  const signOut = useCallback(async () => {
    await authRepository.signOut();
  }, []);

  return <SessionContext.Provider value={{ loading, session, ctx, refresh, signOut }}>{children}</SessionContext.Provider>;
}
