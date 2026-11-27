import { useMemo, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { resolveReturnTo } from '@/auth/returnTo';
import { Alert } from '@/components/ui/Alert';
import { BrandMark, Wordmark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { getErrorMessage } from '@/lib/errors';
import { ethiopianLabel, formatLongDate } from '@/lib/format';

interface ClientErrors {
  studentId?: string;
  password?: string;
}

function TodayPanel() {
  // Computed once per mount: both calendars for the same moment, in Addis Ababa time.
  const today = useMemo(() => {
    const now = new Date();
    return { gregorian: formatLongDate(now), ethiopian: ethiopianLabel(now) };
  }, []);

  return (
    <div>
      <p className="text-sm text-slate-400">Today</p>
      <p className="mt-1 text-lg font-medium text-white">{today.gregorian}</p>
      <p className="mt-0.5 text-sm text-slate-400">
        {today.ethiopian} <span className="text-slate-500">E.C.</span>
      </p>
    </div>
  );
}

export function LoginPage() {
  const { login, logoutReason } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<ClientErrors>({});

  const mutation = useMutation({
    mutationFn: () => login(studentId.trim(), password),
    onSuccess: (user) => {
      navigate(resolveReturnTo(params.get('returnTo'), user.role), { replace: true });
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;

    // No format check on the ID: the seeded admin's ID is set in the server's .env and may not follow መርሐ/NNNN/YY.
    const next: ClientErrors = {};
    if (!studentId.trim()) next.studentId = 'Enter your student ID.';
    if (!password) next.password = 'Enter your password.';
    setClientErrors(next);
    if (Object.keys(next).length > 0) return;

    mutation.mutate();
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-ink p-10 lg:flex">
        <Wordmark light />
        <div className="max-w-md">
          <p className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Every class, accounted for.
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Check students in as class begins, correct a record when something was missed, and keep each
            class timetable current.
          </p>
        </div>
        <TodayPanel />
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark className="h-9 w-9 text-xl" />
            <span className="text-base font-semibold tracking-tight">Merha Attendance</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-ink">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted">
            Use the student ID you were given. Administrators sign in with the ID issued to them.
          </p>

          {logoutReason === 'expired' ? (
            <Alert tone="warning" className="mt-6" title="Your session ended">
              Sign in again to continue.
            </Alert>
          ) : null}

          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            {mutation.isError ? (
              <Alert tone="error">{getErrorMessage(mutation.error)}</Alert>
            ) : null}

            <TextField
              label="Student ID"
              name="studentId"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              error={clientErrors.studentId}
              placeholder="መርሐ/0001/19"
              autoComplete="username"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              disabled={mutation.isPending}
              className="tabular-nums"
            />

            <TextField
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={clientErrors.password}
              autoComplete="current-password"
              disabled={mutation.isPending}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="rounded-md p-2 text-slate-500 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
            />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              loading={mutation.isPending}
              icon={mutation.isPending ? undefined : <LogIn className="h-4 w-4" aria-hidden="true" />}
            >
              {mutation.isPending ? 'Signing in' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted">
            Having trouble signing in? Contact your administrator.
          </p>
        </div>
      </main>
    </div>
  );
}
