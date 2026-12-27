import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert, ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { useAuth } from '@/context/AuthContext';
import { PORTAL_ROUTES } from '@/lib/adminRoute';
import { loginSchema } from '@/lib/validation';

const LOCKOUT_KEY = 'kyd-login-guard';

interface LockState {
  failures: number;
  lockedUntil: number;
}

function readLockState(): LockState {
  try {
    const raw = sessionStorage.getItem(LOCKOUT_KEY);
    if (!raw) return { failures: 0, lockedUntil: 0 };
    return JSON.parse(raw) as LockState;
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

export function AdminLogin() {
  const { admin, loading, backendMode, isConfigured, signIn, authError } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);

  useEffect(() => {
    const tick = () => {
      const state = readLockState();
      const remaining = Math.max(0, Math.ceil((state.lockedUntil - Date.now()) / 1000));
      setCooldownSec(remaining);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!loading && admin) {
    return <Navigate to={PORTAL_ROUTES.dashboard} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (cooldownSec > 0) return;

    const parsed = loginSchema.safeParse({ username, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please enter valid credentials.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = await signIn(parsed.data.username, parsed.data.password);
    setSubmitting(false);

    if (!result.ok) {
      const prev = readLockState();
      const failures = prev.failures + 1;
      const delayMs = failures >= 6 ? 60_000 : failures >= 4 ? 15_000 : 0;
      const next: LockState = { failures, lockedUntil: delayMs ? Date.now() + delayMs : 0 };
      sessionStorage.setItem(LOCKOUT_KEY, JSON.stringify(next));
      setError(result.error ?? 'Sign-in failed.');
      return;
    }

    sessionStorage.removeItem(LOCKOUT_KEY);
    navigate(PORTAL_ROUTES.dashboard, { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-600 hover:text-navy-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Public Website
        </Link>

        <div className="rounded-[2rem] border border-navy-100 bg-white p-8 shadow-elevated sm:p-10">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-700">
                Know Your Doctor
              </p>
              <h1 className="font-display text-2xl font-medium text-navy-950">Admin Sign In</h1>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-navy-600">
            {backendMode === 'local'
              ? 'Sign in with your administrator username and password to edit, preview, and publish your website. Credentials are verified server-side and can be changed inside Admin Settings.'
              : 'Protected portal for authorized clinic administrators. Authentication is enforced server-side.'}
          </p>

          {!loading && !isConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Backend Configuration Required</p>
                <p className="mt-1">
                  Run locally with <code className="rounded bg-amber-100 px-1 py-0.5">npm run dev</code>{' '}
                  or configure <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_URL</code>{' '}
                  and <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code>{' '}
                  for cloud deployment.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Username or Email"
              type="text"
              required
              autoComplete="username"
              placeholder={
                backendMode === 'supabase'
                  ? 'nish.deshmukh465@gmail.com or username'
                  : 'Enter username'
              }
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading || !isConfigured || submitting}
            />
            <Input
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading || !isConfigured || submitting}
            />

            {(error || authError) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error || authError}</span>
              </div>
            )}

            {cooldownSec > 0 && (
              <p className="rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                Too many failed attempts. Please wait {cooldownSec}s before trying again.
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={loading || !isConfigured || submitting || cooldownSec > 0}
            >
              {submitting ? 'Verifying Credentials…' : 'Sign In'}
            </Button>
          </form>
        </div>

        <p className="mt-5 text-center text-[11px] text-navy-400">
          Public visitors do not need an account. Unauthorized access attempts are blocked by the server.
        </p>
      </div>
    </div>
  );
}
