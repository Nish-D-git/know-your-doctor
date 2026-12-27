import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { env } from '@/lib/env';
import { getSupabaseClient } from '@/lib/supabase';
import type { AdminRecord } from '@/types/portfolio';

export type BackendMode = 'supabase' | 'local' | 'unconfigured';

interface AuthContextValue {
  backendMode: BackendMode;
  session: Session | null;
  user: User | null;
  admin: AdminRecord | null;
  loading: boolean;
  isConfigured: boolean;
  authError: string | null;
  signIn: (usernameOrEmail: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshAdmin: () => Promise<void>;
  updateEmail: (email: string) => Promise<{ ok: boolean; message?: string; error?: string }>;
  updateUsername: (username: string) => Promise<{ ok: boolean; error?: string }>;
  updatePassword: (password: string) => Promise<{ ok: boolean; error?: string }>;
  updateLocalCredentials: (params: {
    currentPassword: string;
    newUsername?: string;
    newPassword?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [backendMode, setBackendMode] = useState<BackendMode>(
    env.isSupabaseConfigured ? 'supabase' : 'unconfigured'
  );
  const [session, setSession] = useState<Session | null>(null);
  const [admin, setAdmin] = useState<AdminRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const verifyAdminRow = useCallback(async (activeSession: Session | null) => {
    const supabase = getSupabaseClient();
    if (!supabase || !activeSession?.user) {
      setAdmin(null);
      return null;
    }

    // Prefer selecting username too; gracefully fall back if migration 0004 isn't run yet.
    let { data, error } = await supabase
      .from('admins')
      .select('id, user_id, email, username, display_name, role, is_active')
      .eq('user_id', activeSession.user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error && /username/i.test(error.message)) {
      const fallback = await supabase
        .from('admins')
        .select('id, user_id, email, display_name, role, is_active')
        .eq('user_id', activeSession.user.id)
        .eq('is_active', true)
        .maybeSingle();
      data = fallback.data as typeof data;
      error = fallback.error;
    }

    if (error || !data) {
      setAdmin(null);
      setAuthError('This account is not authorized as an active administrator.');
      return null;
    }

    setAuthError(null);
    setAdmin(data as AdminRecord);
    return data as AdminRecord;
  }, []);

  useEffect(() => {
    let mounted = true;

    // 1. Production cloud mode: Supabase configured
    if (env.isSupabaseConfigured) {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      setBackendMode('supabase');
      supabase.auth.getSession().then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        await verifyAdminRow(data.session);
        if (mounted) setLoading(false);
      });

      const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        setSession(nextSession);
        void verifyAdminRow(nextSession);
      });

      return () => {
        mounted = false;
        listener.subscription.unsubscribe();
      };
    }

    // 2. Local backend mode: check if /api/health is served by server/local-api.mjs
    (async () => {
      try {
        const res = await fetch('/api/health', { credentials: 'include' });
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; mode?: string };
          if (data.ok && data.mode === 'local') {
            if (!mounted) return;
            setBackendMode('local');
            const meRes = await fetch('/api/auth/me', { credentials: 'include' });
            if (meRes.ok) {
              const me = (await meRes.json()) as { authenticated: boolean; admin: AdminRecord | null };
              if (mounted) {
                setAdmin(me.authenticated ? me.admin : null);
              }
            }
            if (mounted) setLoading(false);
            return;
          }
        }
      } catch {
        // Static deployment with no local API
      }

      if (mounted) {
        setBackendMode('unconfigured');
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [verifyAdminRow]);

  const signIn = useCallback(
    async (usernameOrEmail: string, password: string) => {
      if (backendMode === 'local') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ username: usernameOrEmail, password }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          admin?: AdminRecord;
          error?: string;
        };

        if (!res.ok || !payload.admin) {
          return { ok: false, error: payload.error ?? 'Invalid username or password.' };
        }

        setAuthError(null);
        setAdmin(payload.admin);
        return { ok: true };
      }

      if (backendMode === 'supabase') {
        const supabase = getSupabaseClient();
        if (!supabase) return { ok: false, error: 'Authentication client unavailable.' };

        const identifier = usernameOrEmail.trim();
        let loginEmail = identifier;

        // If user typed a username (no "@"), resolve it to the admin's email server-side.
        if (!identifier.includes('@')) {
          const { data: resolved, error: resolveErr } = await supabase.rpc(
            'resolve_admin_login_email',
            { p_identifier: identifier }
          );
          if (resolveErr) {
            return {
              ok: false,
              error:
                'Username login is not enabled yet in Supabase. Sign in with your email address or run migration 0004.',
            };
          }
          if (!resolved || typeof resolved !== 'string') {
            return { ok: false, error: 'Invalid credentials or account temporarily rate-limited.' };
          }
          loginEmail = resolved;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password,
        });
        if (error || !data.session) {
          return { ok: false, error: 'Invalid credentials or account temporarily rate-limited.' };
        }

        const adminRow = await verifyAdminRow(data.session);
        if (!adminRow) {
          await supabase.auth.signOut();
          return { ok: false, error: 'This account does not have administrator permissions.' };
        }

        setSession(data.session);
        return { ok: true };
      }

      return {
        ok: false,
        error:
          'No authentication backend is running. Configure Supabase or run locally with npm run dev.',
      };
    },
    [backendMode, verifyAdminRow]
  );

  const signOut = useCallback(async () => {
    if (backendMode === 'local') {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    } else if (backendMode === 'supabase') {
      const supabase = getSupabaseClient();
      if (supabase) await supabase.auth.signOut();
    }
    setSession(null);
    setAdmin(null);
    setAuthError(null);
  }, [backendMode]);

  const refreshAdmin = useCallback(async () => {
    if (backendMode === 'local') {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const me = (await res.json()) as { authenticated: boolean; admin: AdminRecord | null };
        setAdmin(me.authenticated ? me.admin : null);
      }
      return;
    }
    await verifyAdminRow(session);
  }, [backendMode, session, verifyAdminRow]);

  const updateEmail = useCallback(async (email: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.updateUser({ email });
    if (error) return { ok: false, error: error.message };
    return {
      ok: true,
      message: 'A confirmation link has been sent to verify your new email address.',
    };
  }, []);

  const updateUsername = useCallback(
    async (rawUsername: string) => {
      const cleaned = rawUsername.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,60}$/.test(cleaned)) {
        return {
          ok: false,
          error: 'Username must be 3–60 characters using only letters, numbers, dots, underscores, or hyphens.',
        };
      }
      const supabase = getSupabaseClient();
      if (!supabase || !admin) return { ok: false, error: 'Not authenticated.' };

      const { error } = await supabase
        .from('admins')
        .update({ username: cleaned })
        .eq('id', admin.id);

      if (error) {
        return { ok: false, error: error.message };
      }

      setAdmin((prev) => (prev ? { ...prev, username: cleaned } : prev));
      return { ok: true };
    },
    [admin]
  );

  const updatePassword = useCallback(async (password: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const updateLocalCredentials = useCallback(
    async ({
      currentPassword,
      newUsername,
      newPassword,
    }: {
      currentPassword: string;
      newUsername?: string;
      newPassword?: string;
    }) => {
      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newUsername, newPassword }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        admin?: AdminRecord;
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        return { ok: false, error: payload.error ?? 'Could not update credentials.' };
      }
      if (payload.admin) setAdmin(payload.admin);
      return { ok: true };
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        backendMode,
        session,
        user: session?.user ?? null,
        admin,
        loading,
        isConfigured: backendMode !== 'unconfigured',
        authError,
        signIn,
        signOut,
        refreshAdmin,
        updateEmail,
        updateUsername,
        updatePassword,
        updateLocalCredentials,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
