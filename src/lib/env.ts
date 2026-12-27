const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
const rawSiteUrl = (import.meta.env.VITE_PUBLIC_SITE_URL ?? '').trim();

const looksLikePlaceholder = (value: string) =>
  !value ||
  value.includes('YOUR_PROJECT_ID') ||
  value.includes('YOUR_SUPABASE_ANON_KEY');

export const env = {
  supabaseUrl: rawUrl,
  supabaseAnonKey: rawAnonKey,
  publicSiteUrl: rawSiteUrl,
  isSupabaseConfigured:
    !looksLikePlaceholder(rawUrl) &&
    !looksLikePlaceholder(rawAnonKey) &&
    /^https:\/\/.+/i.test(rawUrl),
} as const;
