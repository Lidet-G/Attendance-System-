import { AlertTriangle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';

/**
 * The API has no refresh endpoint, so the only way to extend a session is to sign in again.
 * This warns early and keeps the person's place via ?returnTo=.
 */
export function SessionExpiryBanner() {
  const { expiringSoon, msLeft, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!expiringSoon || msLeft === null) return null;

  const minutes = Math.max(1, Math.ceil(msLeft / 60_000));

  const signInAgain = () => {
    const returnTo = `${location.pathname}${location.search}`;
    logout('expired');
    navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`, { replace: true });
  };

  return (
    <div role="status" className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 text-sm text-amber-900 sm:px-6 lg:px-8">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <p className="min-w-0 flex-1">
          Your session ends in {minutes} {minutes === 1 ? 'minute' : 'minutes'}. Sign in again to keep
          working. You will return to this page.
        </p>
        <button
          type="button"
          onClick={signInAgain}
          className="shrink-0 rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          Sign in again
        </button>
      </div>
    </div>
  );
}
