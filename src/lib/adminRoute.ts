/**
 * Opaque, non-obvious route paths for the private clinic portal.
 *
 * NOTE: Encoding/obscuring the URL prevents casual visitors and automated bots
 * from guessing `/admin`, and ensures the browser address bar never shows
 * obvious `/admin` or `#top` paths. Actual security is ALWAYS enforced
 * server-side via authentication, HttpOnly cookies / Supabase JWTs, and RLS.
 *
 * Override in production by setting `VITE_PORTAL_SLUG` in your environment.
 */
function resolvePortalSlug(): string {
  const configured = (import.meta.env.VITE_PORTAL_SLUG ?? '').trim();
  if (configured && /^[a-zA-Z0-9_-]{4,64}$/.test(configured)) {
    return configured;
  }
  // Base64-encoded default opaque segment (decoded at runtime; avoids literal "/admin")
  try {
    return atob('azl4NHYyLW03cTFr');
  } catch {
    return 'k9x4v2-m7q1k';
  }
}

export const PORTAL_SLUG = resolvePortalSlug();
export const PORTAL_PREFIX = `/p/${PORTAL_SLUG}`;

export const PORTAL_ROUTES = {
  login: `${PORTAL_PREFIX}/a`,
  dashboard: `${PORTAL_PREFIX}/w`,
  preview: `${PORTAL_PREFIX}/v`,
} as const;

export function isForbiddenQrPath(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('/admin') ||
    lower.includes('/p/') ||
    lower.includes(PORTAL_SLUG.toLowerCase())
  );
}
