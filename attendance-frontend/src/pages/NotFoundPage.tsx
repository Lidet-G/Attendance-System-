import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { homeFor } from '@/auth/returnTo';
import { cn } from '@/lib/cn';

export function NotFoundPage({ embedded = false }: { embedded?: boolean }) {
  const { user } = useAuth();
  const target = user ? homeFor(user.role) : '/login';

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-4 text-center',
        embedded ? 'py-24' : 'min-h-screen',
      )}
    >
      <p className="text-5xl font-semibold tabular-nums text-slate-300">404</p>
      <h1 className="mt-4 text-xl font-semibold text-ink">This page doesn't exist</h1>
      <p className="mt-1.5 max-w-sm text-sm text-muted">
        The link may be out of date, or the address was typed incorrectly.
      </p>
      <Link
        to={target}
        className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        {user ? 'Go to your home page' : 'Go to sign in'}
      </Link>
    </div>
  );
}
