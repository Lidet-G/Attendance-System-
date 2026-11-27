import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import type { Role } from '@/lib/types';
import { useAuth } from './AuthContext';
import { homeFor, resolveReturnTo } from './returnTo';

/** Everything behind the login. Remembers where the person was heading. */
export function RequireAuth() {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) {
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
  }
  return <Outlet />;
}

/**
 * UI-level role gate. The server stays the authority (it answers 403), and several
 * read endpoints are public, so this only keeps people out of screens that cannot work for them.
 */
export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === role) return <Outlet />;
  // An admin who lands on a student screen goes to the admin home; a student on an admin screen is told no.
  return <Navigate to={role === 'admin' ? '/forbidden' : homeFor(user.role)} replace />;
}

/** The login page: signed-in users are sent on to where they were going. */
export function GuestOnly() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  if (user) return <Navigate to={resolveReturnTo(params.get('returnTo'), user.role)} replace />;
  return <Outlet />;
}

export function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return null;
  return <Navigate to={homeFor(user.role)} replace />;
}
