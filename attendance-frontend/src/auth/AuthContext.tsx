import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import * as authApi from '@/api/auth';
import { SESSION_WARNING_MS } from '@/lib/constants';
import { setUnauthorizedHandler } from '@/lib/http';
import {
  SESSION_STORAGE_KEY,
  clearSession,
  getTokenExpiry,
  readSession,
  writeSession,
} from '@/lib/token';
import type { Session, SessionUser } from '@/lib/types';

/** Why the user was signed out without asking to be. */
export type LogoutReason = 'expired';

interface AuthContextValue {
  session: Session | null;
  user: SessionUser | null;
  isAdmin: boolean;
  /** Milliseconds until the JWT expires, or null when the token has no readable `exp`. */
  msLeft: number | null;
  /** True during the last SESSION_WARNING_MS before expiry. */
  expiringSoon: boolean;
  logoutReason: LogoutReason | null;
  login: (studentId: string, password: string) => Promise<SessionUser>;
  logout: (reason?: LogoutReason) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface Boot {
  session: Session | null;
  expired: boolean;
}

/** Restores the stored session, dropping it if the JWT already ran out while the app was closed. */
function boot(): Boot {
  const stored = readSession();
  if (!stored) return { session: null, expired: false };
  const expiresAt = getTokenExpiry(stored.token);
  if (expiresAt !== null && expiresAt <= Date.now()) {
    clearSession();
    return { session: null, expired: true };
  }
  return { session: stored, expired: false };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [initial] = useState(boot);
  const [session, setSession] = useState<Session | null>(initial.session);
  const [logoutReason, setLogoutReason] = useState<LogoutReason | null>(
    initial.expired ? 'expired' : null,
  );
  const [now, setNow] = useState(() => Date.now());

  const logout = useCallback(
    (reason?: LogoutReason) => {
      clearSession();
      setSession(null);
      setLogoutReason(reason ?? null);
      queryClient.clear();
    },
    [queryClient],
  );

  const login = useCallback(
    async (studentId: string, password: string): Promise<SessionUser> => {
      const result = await authApi.login(studentId, password);
      const next: Session = { token: result.token, user: result.user };
      queryClient.clear();
      writeSession(next);
      setNow(Date.now());
      setSession(next);
      setLogoutReason(null);
      return next.user;
    },
    [queryClient],
  );

  // Any 401 outside the login call means the server no longer accepts our token.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (readSession()) logout('expired');
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Keep other tabs in sync: signing out (or in) in one tab updates the rest.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== SESSION_STORAGE_KEY) return;
      queryClient.clear();
      setSession(readSession());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [queryClient]);

  // Clock tick for the expiry countdown. Also re-checks when the tab regains focus,
  // because timers are throttled while a tab sits in the background.
  useEffect(() => {
    if (!session) return undefined;
    const tick = () => setNow(Date.now());
    tick();
    const interval = window.setInterval(tick, 15_000);
    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', tick);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [session]);

  const expiresAt = useMemo(() => (session ? getTokenExpiry(session.token) : null), [session]);
  const msLeft = expiresAt === null ? null : expiresAt - now;

  useEffect(() => {
    if (session && msLeft !== null && msLeft <= 0) logout('expired');
  }, [session, msLeft, logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAdmin: session?.user.role === 'admin',
      msLeft,
      expiringSoon: msLeft !== null && msLeft > 0 && msLeft <= SESSION_WARNING_MS,
      logoutReason,
      login,
      logout,
    }),
    [session, msLeft, logoutReason, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
