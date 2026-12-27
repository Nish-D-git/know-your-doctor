-- =============================================================================
-- Migration 0004: Admin Username Login Support (Username OR Email)
-- =============================================================================
-- Lets authorized administrators sign in using either their email address OR
-- a chosen lowercase username. Password verification ALWAYS remains strictly
-- server-side inside Supabase Auth (`signInWithPassword`).
--
-- Security note: `resolve_admin_login_email` only performs an exact lowercase
-- match against active rows and never returns passwords or admin privileges.
-- Note that mapping a public username to an email creates a minor enumeration
-- surface; choose a non-obvious username if you want to minimize exposure.
-- =============================================================================

ALTER TABLE public.admins
  ADD COLUMN IF NOT EXISTS username text;

-- Enforce case-insensitive uniqueness for non-null usernames
CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_username_lower
  ON public.admins (lower(username))
  WHERE username IS NOT NULL;

-- Assign default username 'doctor' for the primary admin account if not yet set
UPDATE public.admins
SET username = 'doctor'
WHERE lower(email) = 'nish.deshmukh465@gmail.com'
  AND username IS NULL
  AND NOT EXISTS (SELECT 1 FROM public.admins WHERE lower(username) = 'doctor');

-- Exact-match username -> email resolver for Supabase Auth sign-in
CREATE OR REPLACE FUNCTION public.resolve_admin_login_email(p_identifier text)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean text;
  v_email text;
BEGIN
  v_clean := lower(trim(COALESCE(p_identifier, '')));
  IF char_length(v_clean) < 2 OR char_length(v_clean) > 254 THEN
    RETURN NULL;
  END IF;

  IF position('@' in v_clean) > 0 THEN
    RETURN v_clean;
  END IF;

  -- Restrict username characters strictly (no SQL wildcards or control chars)
  IF v_clean !~ '^[a-z0-9._-]+$' THEN
    RETURN NULL;
  END IF;

  SELECT a.email
  INTO v_email
  FROM public.admins a
  WHERE lower(a.username) = v_clean
    AND a.is_active = true
  LIMIT 1;

  RETURN v_email;
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_admin_login_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_admin_login_email(text) TO anon, authenticated;
