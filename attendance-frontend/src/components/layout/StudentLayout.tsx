import { NavLink, Outlet } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { useSignOut } from '@/auth/useSignOut';
import { Wordmark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { STUDENT_NAV, navLinkClass } from './nav';
import { SessionExpiryBanner } from './SessionExpiryBanner';

export function StudentLayout() {
  const { user } = useAuth();
  const signOut = useSignOut();

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:shadow-pop"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4 sm:px-6">
          <Wordmark />

          <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
            {STUDENT_NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => navLinkClass(isActive)}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="truncate text-sm font-medium leading-tight text-ink">{user?.fullName}</p>
              <p className="truncate text-xs tabular-nums leading-tight text-muted">{user?.studentId}</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              onClick={signOut}
            >
              Sign out
            </Button>
          </div>
        </div>

        <nav aria-label="Main" className="flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 sm:hidden">
          {STUDENT_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `${navLinkClass(isActive)} shrink-0`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <SessionExpiryBanner />
      <main id="main" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
