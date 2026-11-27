import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { homeFor } from '@/auth/returnTo';

export function ForbiddenPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white text-slate-500">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-semibold text-ink">You don't have access to this page</h1>
      <p className="mt-1.5 max-w-sm text-sm text-muted">
        This area is for administrators. If you need access, ask an administrator.
      </p>
      <Link
        to={user ? homeFor(user.role) : '/login'}
        className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        Go to your home page
      </Link>
    </div>
  );
}
