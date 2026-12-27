import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

let client: SupabaseClient | null = null;

/**
 * Returns the singleton Supabase browser client configured with the PUBLIC anon key.
 * All privileged authorization is enforced server-side via PostgreSQL Row Level Security.
 * Returns null if Supabase environment variables have not yet been configured.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!env.isSupabaseConfigured) {
    return null;
  }

  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'kyd-admin-auth',
      },
    });
  }

  return client;
}
