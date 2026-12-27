-- =============================================================================
-- Know Your Doctor — Initial PostgreSQL Schema & Security Policies (Supabase)
-- =============================================================================
-- Designed for Supabase Free Tier (PostgreSQL + Auth + Storage + RLS).
--
-- Security guarantees enforced at the database layer:
--   1. Only authenticated active rows in public.admins can read/write drafts,
--      admin records, gallery draft storage, or appointment enquiries.
--   2. Anonymous public visitors can ONLY read the single current row in
--      public.published_profiles (is_current = true). They cannot read ANY
--      draft/working tables or admins.
--   3. Anonymous public visitors can ONLY INSERT into appointment_enquiries
--      with strict CHECK constraints (no SELECT/UPDATE/DELETE).
--   4. Publishing is ATOMIC inside public.publish_current_draft() using a
--      single transaction; partial updates are never exposed publicly.
--   5. Discarding a draft is ATOMIC inside public.discard_current_draft().
--   6. Draft images live in private bucket `draft-media` (admin-only);
--      published images are promoted to `public-media` (public read-only).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Helper: Updated-at trigger function
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. Admins Table (Strict server-side admin authorization)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE CHECK (char_length(email) BETWEEN 3 AND 254),
  display_name text NOT NULL DEFAULT 'Administrator' CHECK (char_length(display_name) <= 120),
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admins_user_id ON public.admins(user_id) WHERE is_active = true;

DROP TRIGGER IF EXISTS trg_admins_updated_at ON public.admins;
CREATE TRIGGER trg_admins_updated_at
  BEFORE UPDATE ON public.admins
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Helper function checked by every RLS policy and privileged RPC.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins a
    WHERE a.user_id = auth.uid()
      AND a.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- -----------------------------------------------------------------------------
-- 3. Working / Draft Normalized Tables (ADMIN-ONLY via RLS)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.doctor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key boolean NOT NULL DEFAULT true UNIQUE CHECK (singleton_key = true),
  full_name text NOT NULL DEFAULT 'Dr. [Doctor Name]' CHECK (char_length(full_name) <= 140),
  designation text NOT NULL DEFAULT 'Dentist / Dental Surgeon' CHECK (char_length(designation) <= 140),
  qualifications_summary text NOT NULL DEFAULT '[Degree / Qualifications Placeholder]' CHECK (char_length(qualifications_summary) <= 240),
  years_of_experience text NOT NULL DEFAULT '[X]+ Years' CHECK (char_length(years_of_experience) <= 60),
  registration_number text NOT NULL DEFAULT '[Registration Placeholder]' CHECK (char_length(registration_number) <= 100),
  hero_intro text NOT NULL DEFAULT '' CHECK (char_length(hero_intro) <= 600),
  portrait_url text NOT NULL DEFAULT '' CHECK (char_length(portrait_url) <= 1000),
  portrait_storage_path text NOT NULL DEFAULT '' CHECK (char_length(portrait_storage_path) <= 500),
  portrait_is_draft boolean NOT NULL DEFAULT false,
  portrait_alt text NOT NULL DEFAULT 'Portrait of the doctor' CHECK (char_length(portrait_alt) <= 240),
  about_intro text NOT NULL DEFAULT '' CHECK (char_length(about_intro) <= 2500),
  philosophy text NOT NULL DEFAULT '' CHECK (char_length(philosophy) <= 1800),
  specialization_summary text NOT NULL DEFAULT '' CHECK (char_length(specialization_summary) <= 600),
  patient_care_approach text NOT NULL DEFAULT '' CHECK (char_length(patient_care_approach) <= 1800),
  professional_interests text[] NOT NULL DEFAULT '{}'::text[],
  meta_title text NOT NULL DEFAULT 'Know Your Doctor — Dentist Portfolio' CHECK (char_length(meta_title) <= 160),
  meta_description text NOT NULL DEFAULT '' CHECK (char_length(meta_description) <= 320),
  is_placeholder boolean NOT NULL DEFAULT true,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_doctor_profiles_updated_at ON public.doctor_profiles;
CREATE TRIGGER trg_doctor_profiles_updated_at
  BEFORE UPDATE ON public.doctor_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  degree text NOT NULL CHECK (char_length(degree) BETWEEN 1 AND 180),
  institution text NOT NULL CHECK (char_length(institution) BETWEEN 1 AND 220),
  university text NOT NULL DEFAULT '' CHECK (char_length(university) <= 220),
  graduation_year text NOT NULL DEFAULT '' CHECK (char_length(graduation_year) <= 40),
  certifications text NOT NULL DEFAULT '' CHECK (char_length(certifications) <= 1000),
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_education_profile_order ON public.education(profile_id, sort_order);

CREATE TABLE IF NOT EXISTS public.experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  organization text NOT NULL CHECK (char_length(organization) BETWEEN 1 AND 220),
  position text NOT NULL CHECK (char_length(position) BETWEEN 1 AND 180),
  duration text NOT NULL DEFAULT '' CHECK (char_length(duration) <= 100),
  location text NOT NULL DEFAULT '' CHECK (char_length(location) <= 180),
  responsibilities text[] NOT NULL DEFAULT '{}'::text[],
  is_current boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_experience_profile_order ON public.experience(profile_id, sort_order);

CREATE TABLE IF NOT EXISTS public.specializations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  category text NOT NULL DEFAULT 'Dental Care' CHECK (char_length(category) <= 100),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 800),
  icon_name text NOT NULL DEFAULT 'Sparkles' CHECK (char_length(icon_name) <= 60),
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_specializations_profile_order ON public.specializations(profile_id, sort_order);

CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 220),
  category text NOT NULL DEFAULT 'Award' CHECK (
    category IN ('Award', 'Certification', 'Conference', 'Workshop', 'Publication', 'Membership', 'Other')
  ),
  issuer text NOT NULL DEFAULT '' CHECK (char_length(issuer) <= 220),
  year text NOT NULL DEFAULT '' CHECK (char_length(year) <= 40),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_achievements_profile_order ON public.achievements(profile_id, sort_order);

CREATE TABLE IF NOT EXISTS public.clinic_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  clinic_name text NOT NULL DEFAULT '[Clinic Name]' CHECK (char_length(clinic_name) <= 200),
  tagline text NOT NULL DEFAULT '' CHECK (char_length(tagline) <= 240),
  address_line text NOT NULL DEFAULT '[Clinic Address]' CHECK (char_length(address_line) <= 400),
  city_state_zip text NOT NULL DEFAULT '[City, State, Postal Code]' CHECK (char_length(city_state_zip) <= 200),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 40),
  whatsapp text NOT NULL DEFAULT '' CHECK (char_length(whatsapp) <= 40),
  email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 254),
  google_maps_url text NOT NULL DEFAULT '' CHECK (char_length(google_maps_url) <= 1000),
  map_embed_url text NOT NULL DEFAULT '' CHECK (char_length(map_embed_url) <= 1500),
  opening_hours jsonb NOT NULL DEFAULT '[]'::jsonb,
  weekly_holidays text NOT NULL DEFAULT 'Sunday (Placeholder)' CHECK (char_length(weekly_holidays) <= 200),
  appointment_note text NOT NULL DEFAULT 'Submitting an enquiry does not confirm an appointment. Our clinic team will contact you to confirm availability.' CHECK (char_length(appointment_note) <= 500),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 180),
  category text NOT NULL DEFAULT 'Clinic' CHECK (
    category IN ('Clinic', 'Doctor', 'Equipment', 'Facilities', 'Other')
  ),
  caption text NOT NULL DEFAULT '' CHECK (char_length(caption) <= 500),
  image_url text NOT NULL CHECK (char_length(image_url) <= 1000),
  storage_path text NOT NULL DEFAULT '' CHECK (char_length(storage_path) <= 500),
  is_draft_asset boolean NOT NULL DEFAULT false,
  consent_confirmed boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_gallery_profile_order ON public.gallery(profile_id, sort_order);

CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (char_length(platform) BETWEEN 1 AND 80),
  label text NOT NULL DEFAULT '' CHECK (char_length(label) <= 120),
  url text NOT NULL CHECK (char_length(url) <= 1000),
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_social_links_profile_order ON public.social_links(profile_id, sort_order);

-- -----------------------------------------------------------------------------
-- 4. Draft Tracking Table (ADMIN-ONLY via RLS)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profile_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  has_unpublished_changes boolean NOT NULL DEFAULT false,
  draft_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_saved_note text NOT NULL DEFAULT '' CHECK (char_length(last_saved_note) <= 300),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 5. Published Snapshots Table (ATOMIC PUBLIC READ)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.published_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  version_number integer NOT NULL CHECK (version_number > 0),
  snapshot jsonb NOT NULL,
  publish_note text NOT NULL DEFAULT '' CHECK (char_length(publish_note) <= 300),
  is_current boolean NOT NULL DEFAULT false,
  published_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (profile_id, version_number)
);

-- Guarantee AT MOST ONE current published version at the database level.
CREATE UNIQUE INDEX IF NOT EXISTS idx_published_profiles_single_current
  ON public.published_profiles(profile_id)
  WHERE is_current = true;

CREATE INDEX IF NOT EXISTS idx_published_profiles_lookup
  ON public.published_profiles(is_current, published_at DESC);

-- -----------------------------------------------------------------------------
-- 6. Appointment Enquiries (Public INSERT-only, Admin-only SELECT/UPDATE/DELETE)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointment_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text NOT NULL CHECK (char_length(trim(patient_name)) BETWEEN 2 AND 140),
  phone text NOT NULL CHECK (char_length(trim(phone)) BETWEEN 6 AND 40),
  email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 254),
  preferred_date text NOT NULL DEFAULT '' CHECK (char_length(preferred_date) <= 40),
  preferred_time text NOT NULL DEFAULT '' CHECK (char_length(preferred_time) <= 60),
  treatment_interest text NOT NULL DEFAULT '' CHECK (char_length(treatment_interest) <= 160),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 1500),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.appointment_enquiries(created_at DESC);

-- -----------------------------------------------------------------------------
-- 7. Snapshot Builder & Atomic Draft/Publish RPC Functions
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.build_profile_snapshot(p_profile_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_doctor jsonb;
  v_clinic jsonb;
  v_education jsonb;
  v_experience jsonb;
  v_specializations jsonb;
  v_achievements jsonb;
  v_gallery jsonb;
  v_social jsonb;
BEGIN
  SELECT to_jsonb(dp) - 'updated_by' - 'singleton_key'
  INTO v_doctor
  FROM public.doctor_profiles dp
  WHERE dp.id = p_profile_id;

  IF v_doctor IS NULL THEN
    RAISE EXCEPTION 'Doctor profile not found';
  END IF;

  SELECT to_jsonb(cd)
  INTO v_clinic
  FROM public.clinic_details cd
  WHERE cd.profile_id = p_profile_id;

  SELECT COALESCE(jsonb_agg(to_jsonb(e) ORDER BY e.sort_order ASC, e.updated_at ASC), '[]'::jsonb)
  INTO v_education
  FROM public.education e
  WHERE e.profile_id = p_profile_id;

  SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.sort_order ASC, x.updated_at ASC), '[]'::jsonb)
  INTO v_experience
  FROM public.experience x
  WHERE x.profile_id = p_profile_id;

  SELECT COALESCE(jsonb_agg(to_jsonb(s) ORDER BY s.sort_order ASC, s.updated_at ASC), '[]'::jsonb)
  INTO v_specializations
  FROM public.specializations s
  WHERE s.profile_id = p_profile_id;

  SELECT COALESCE(jsonb_agg(to_jsonb(a) ORDER BY a.sort_order ASC, a.updated_at ASC), '[]'::jsonb)
  INTO v_achievements
  FROM public.achievements a
  WHERE a.profile_id = p_profile_id;

  SELECT COALESCE(jsonb_agg(to_jsonb(g) ORDER BY g.sort_order ASC, g.created_at ASC), '[]'::jsonb)
  INTO v_gallery
  FROM public.gallery g
  WHERE g.profile_id = p_profile_id;

  SELECT COALESCE(jsonb_agg(to_jsonb(sl) ORDER BY sl.sort_order ASC, sl.updated_at ASC), '[]'::jsonb)
  INTO v_social
  FROM public.social_links sl
  WHERE sl.profile_id = p_profile_id;

  RETURN jsonb_build_object(
    'doctor', v_doctor,
    'clinic', COALESCE(v_clinic, '{}'::jsonb),
    'education', v_education,
    'experience', v_experience,
    'specializations', v_specializations,
    'achievements', v_achievements,
    'gallery', v_gallery,
    'socialLinks', v_social
  );
END;
$$;

REVOKE ALL ON FUNCTION public.build_profile_snapshot(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.build_profile_snapshot(uuid) TO authenticated;

-- Atomic publish RPC: single transaction replaces current published snapshot
CREATE OR REPLACE FUNCTION public.publish_current_draft(
  p_publish_note text DEFAULT 'Published update'
)
RETURNS public.published_profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile_id uuid;
  v_snapshot jsonb;
  v_next_version integer;
  v_published public.published_profiles;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin role required' USING ERRCODE = '42501';
  END IF;

  SELECT id INTO v_profile_id
  FROM public.doctor_profiles
  WHERE singleton_key = true
  LIMIT 1;

  IF v_profile_id IS NULL THEN
    RAISE EXCEPTION 'Doctor profile record is missing';
  END IF;

  v_snapshot := public.build_profile_snapshot(v_profile_id);

  SELECT COALESCE(MAX(version_number), 0) + 1
  INTO v_next_version
  FROM public.published_profiles
  WHERE profile_id = v_profile_id;

  UPDATE public.published_profiles
  SET is_current = false
  WHERE profile_id = v_profile_id AND is_current = true;

  INSERT INTO public.published_profiles (
    profile_id,
    version_number,
    snapshot,
    publish_note,
    is_current,
    published_by,
    published_at
  )
  VALUES (
    v_profile_id,
    v_next_version,
    v_snapshot,
    LEFT(COALESCE(p_publish_note, ''), 300),
    true,
    auth.uid(),
    now()
  )
  RETURNING * INTO v_published;

  INSERT INTO public.profile_drafts (
    profile_id,
    has_unpublished_changes,
    draft_snapshot,
    last_saved_note,
    updated_by,
    updated_at
  )
  VALUES (
    v_profile_id,
    false,
    v_snapshot,
    'Published v' || v_next_version,
    auth.uid(),
    now()
  )
  ON CONFLICT (profile_id) DO UPDATE SET
    has_unpublished_changes = false,
    draft_snapshot = EXCLUDED.draft_snapshot,
    last_saved_note = EXCLUDED.last_saved_note,
    updated_by = auth.uid(),
    updated_at = now();

  RETURN v_published;
END;
$$;

REVOKE ALL ON FUNCTION public.publish_current_draft(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.publish_current_draft(text) TO authenticated;

-- Atomic discard RPC: restores working tables from the current published snapshot
CREATE OR REPLACE FUNCTION public.discard_current_draft()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile_id uuid;
  v_snapshot jsonb;
  v_doc jsonb;
  v_clinic jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin role required' USING ERRCODE = '42501';
  END IF;

  SELECT id INTO v_profile_id
  FROM public.doctor_profiles
  WHERE singleton_key = true
  LIMIT 1;

  SELECT snapshot INTO v_snapshot
  FROM public.published_profiles
  WHERE profile_id = v_profile_id AND is_current = true
  LIMIT 1;

  IF v_snapshot IS NULL THEN
    RAISE EXCEPTION 'No published snapshot exists to revert to';
  END IF;

  v_doc := v_snapshot -> 'doctor';
  UPDATE public.doctor_profiles SET
    full_name = COALESCE(v_doc ->> 'full_name', full_name),
    designation = COALESCE(v_doc ->> 'designation', designation),
    qualifications_summary = COALESCE(v_doc ->> 'qualifications_summary', ''),
    years_of_experience = COALESCE(v_doc ->> 'years_of_experience', ''),
    registration_number = COALESCE(v_doc ->> 'registration_number', ''),
    hero_intro = COALESCE(v_doc ->> 'hero_intro', ''),
    portrait_url = COALESCE(v_doc ->> 'portrait_url', ''),
    portrait_storage_path = COALESCE(v_doc ->> 'portrait_storage_path', ''),
    portrait_is_draft = COALESCE((v_doc ->> 'portrait_is_draft')::boolean, false),
    portrait_alt = COALESCE(v_doc ->> 'portrait_alt', 'Portrait of the doctor'),
    about_intro = COALESCE(v_doc ->> 'about_intro', ''),
    philosophy = COALESCE(v_doc ->> 'philosophy', ''),
    specialization_summary = COALESCE(v_doc ->> 'specialization_summary', ''),
    patient_care_approach = COALESCE(v_doc ->> 'patient_care_approach', ''),
    professional_interests = COALESCE(
      ARRAY(SELECT jsonb_array_elements_text(COALESCE(v_doc -> 'professional_interests', '[]'::jsonb))),
      '{}'::text[]
    ),
    meta_title = COALESCE(v_doc ->> 'meta_title', meta_title),
    meta_description = COALESCE(v_doc ->> 'meta_description', ''),
    is_placeholder = COALESCE((v_doc ->> 'is_placeholder')::boolean, false),
    updated_by = auth.uid()
  WHERE id = v_profile_id;

  v_clinic := COALESCE(v_snapshot -> 'clinic', '{}'::jsonb);
  IF v_clinic <> '{}'::jsonb THEN
    INSERT INTO public.clinic_details (
      profile_id, clinic_name, tagline, address_line, city_state_zip,
      phone, whatsapp, email, google_maps_url, map_embed_url,
      opening_hours, weekly_holidays, appointment_note
    )
    VALUES (
      v_profile_id,
      COALESCE(v_clinic ->> 'clinic_name', '[Clinic Name]'),
      COALESCE(v_clinic ->> 'tagline', ''),
      COALESCE(v_clinic ->> 'address_line', ''),
      COALESCE(v_clinic ->> 'city_state_zip', ''),
      COALESCE(v_clinic ->> 'phone', ''),
      COALESCE(v_clinic ->> 'whatsapp', ''),
      COALESCE(v_clinic ->> 'email', ''),
      COALESCE(v_clinic ->> 'google_maps_url', ''),
      COALESCE(v_clinic ->> 'map_embed_url', ''),
      COALESCE(v_clinic -> 'opening_hours', '[]'::jsonb),
      COALESCE(v_clinic ->> 'weekly_holidays', ''),
      COALESCE(v_clinic ->> 'appointment_note', '')
    )
    ON CONFLICT (profile_id) DO UPDATE SET
      clinic_name = EXCLUDED.clinic_name,
      tagline = EXCLUDED.tagline,
      address_line = EXCLUDED.address_line,
      city_state_zip = EXCLUDED.city_state_zip,
      phone = EXCLUDED.phone,
      whatsapp = EXCLUDED.whatsapp,
      email = EXCLUDED.email,
      google_maps_url = EXCLUDED.google_maps_url,
      map_embed_url = EXCLUDED.map_embed_url,
      opening_hours = EXCLUDED.opening_hours,
      weekly_holidays = EXCLUDED.weekly_holidays,
      appointment_note = EXCLUDED.appointment_note;
  END IF;

  DELETE FROM public.education WHERE profile_id = v_profile_id;
  INSERT INTO public.education (profile_id, degree, institution, university, graduation_year, certifications, sort_order)
  SELECT v_profile_id, r.degree, r.institution, COALESCE(r.university, ''), COALESCE(r.graduation_year, ''), COALESCE(r.certifications, ''), COALESCE(r.sort_order, 0)
  FROM jsonb_to_recordset(COALESCE(v_snapshot -> 'education', '[]'::jsonb))
    AS r(degree text, institution text, university text, graduation_year text, certifications text, sort_order integer);

  DELETE FROM public.experience WHERE profile_id = v_profile_id;
  INSERT INTO public.experience (profile_id, organization, position, duration, location, responsibilities, is_current, sort_order)
  SELECT v_profile_id, r.organization, r.position, COALESCE(r.duration, ''), COALESCE(r.location, ''),
    COALESCE(ARRAY(SELECT jsonb_array_elements_text(COALESCE(r.responsibilities, '[]'::jsonb))), '{}'::text[]),
    COALESCE(r.is_current, false), COALESCE(r.sort_order, 0)
  FROM jsonb_to_recordset(COALESCE(v_snapshot -> 'experience', '[]'::jsonb))
    AS r(organization text, position text, duration text, location text, responsibilities jsonb, is_current boolean, sort_order integer);

  DELETE FROM public.specializations WHERE profile_id = v_profile_id;
  INSERT INTO public.specializations (profile_id, title, category, description, icon_name, sort_order)
  SELECT v_profile_id, r.title, COALESCE(r.category, 'Dental Care'), COALESCE(r.description, ''), COALESCE(r.icon_name, 'Sparkles'), COALESCE(r.sort_order, 0)
  FROM jsonb_to_recordset(COALESCE(v_snapshot -> 'specializations', '[]'::jsonb))
    AS r(title text, category text, description text, icon_name text, sort_order integer);

  DELETE FROM public.achievements WHERE profile_id = v_profile_id;
  INSERT INTO public.achievements (profile_id, title, category, issuer, year, description, sort_order)
  SELECT v_profile_id, r.title, COALESCE(r.category, 'Award'), COALESCE(r.issuer, ''), COALESCE(r.year, ''), COALESCE(r.description, ''), COALESCE(r.sort_order, 0)
  FROM jsonb_to_recordset(COALESCE(v_snapshot -> 'achievements', '[]'::jsonb))
    AS r(title text, category text, issuer text, year text, description text, sort_order integer);

  DELETE FROM public.gallery WHERE profile_id = v_profile_id;
  INSERT INTO public.gallery (profile_id, title, category, caption, image_url, storage_path, is_draft_asset, consent_confirmed, sort_order)
  SELECT v_profile_id, r.title, COALESCE(r.category, 'Clinic'), COALESCE(r.caption, ''), r.image_url, COALESCE(r.storage_path, ''), COALESCE(r.is_draft_asset, false), COALESCE(r.consent_confirmed, true), COALESCE(r.sort_order, 0)
  FROM jsonb_to_recordset(COALESCE(v_snapshot -> 'gallery', '[]'::jsonb))
    AS r(title text, category text, caption text, image_url text, storage_path text, is_draft_asset boolean, consent_confirmed boolean, sort_order integer);

  DELETE FROM public.social_links WHERE profile_id = v_profile_id;
  INSERT INTO public.social_links (profile_id, platform, label, url, sort_order)
  SELECT v_profile_id, r.platform, COALESCE(r.label, ''), r.url, COALESCE(r.sort_order, 0)
  FROM jsonb_to_recordset(COALESCE(v_snapshot -> 'socialLinks', '[]'::jsonb))
    AS r(platform text, label text, url text, sort_order integer);

  UPDATE public.profile_drafts
  SET has_unpublished_changes = false,
      draft_snapshot = v_snapshot,
      last_saved_note = 'Draft discarded; reverted to published version',
      updated_by = auth.uid(),
      updated_at = now()
  WHERE profile_id = v_profile_id;

  RETURN v_snapshot;
END;
$$;

REVOKE ALL ON FUNCTION public.discard_current_draft() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.discard_current_draft() TO authenticated;

-- -----------------------------------------------------------------------------
-- 8. Row Level Security (RLS) — Enabled on EVERY table
-- -----------------------------------------------------------------------------
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.specializations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.published_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_enquiries ENABLE ROW LEVEL SECURITY;

-- admins: only active admins can read their own row / list admins; NO anon access
DROP POLICY IF EXISTS "admins_select_own" ON public.admins;
CREATE POLICY "admins_select_own" ON public.admins
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND is_active = true);

DROP POLICY IF EXISTS "admins_update_own" ON public.admins;
CREATE POLICY "admins_update_own" ON public.admins
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND is_active = true)
  WITH CHECK (user_id = auth.uid() AND role = (SELECT a.role FROM public.admins a WHERE a.id = admins.id) AND is_active = (SELECT a.is_active FROM public.admins a WHERE a.id = admins.id));

-- Working / draft tables: strictly admin-only
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'doctor_profiles',
    'education',
    'experience',
    'specializations',
    'achievements',
    'clinic_details',
    'gallery',
    'social_links',
    'profile_drafts'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "%s_admin_all" ON public.%I;', t, t);
    EXECUTE format(
      'CREATE POLICY "%s_admin_all" ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());',
      t, t
    );
  END LOOP;
END;
$$;

-- published_profiles: public can read ONLY the current published snapshot
DROP POLICY IF EXISTS "published_profiles_public_read" ON public.published_profiles;
CREATE POLICY "published_profiles_public_read" ON public.published_profiles
  FOR SELECT TO anon, authenticated
  USING (is_current = true OR public.is_admin());

-- Direct writes blocked; must go through publish_current_draft() RPC.
-- Admins retain SELECT history only.

-- appointment_enquiries: anyone can submit (validated by CHECK constraints), only admin can read/manage
DROP POLICY IF EXISTS "enquiries_public_insert" ON public.appointment_enquiries;
CREATE POLICY "enquiries_public_insert" ON public.appointment_enquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "enquiries_admin_select" ON public.appointment_enquiries;
CREATE POLICY "enquiries_admin_select" ON public.appointment_enquiries
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "enquiries_admin_update" ON public.appointment_enquiries;
CREATE POLICY "enquiries_admin_update" ON public.appointment_enquiries
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "enquiries_admin_delete" ON public.appointment_enquiries;
CREATE POLICY "enquiries_admin_delete" ON public.appointment_enquiries
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 9. Storage Buckets & Policies (Private draft-media + Public public-media)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('draft-media', 'draft-media', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('public-media', 'public-media', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- draft-media: completely private, admin-only
DROP POLICY IF EXISTS "draft_media_admin_select" ON storage.objects;
CREATE POLICY "draft_media_admin_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'draft-media' AND public.is_admin());

DROP POLICY IF EXISTS "draft_media_admin_insert" ON storage.objects;
CREATE POLICY "draft_media_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'draft-media' AND public.is_admin());

DROP POLICY IF EXISTS "draft_media_admin_update" ON storage.objects;
CREATE POLICY "draft_media_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'draft-media' AND public.is_admin());

DROP POLICY IF EXISTS "draft_media_admin_delete" ON storage.objects;
CREATE POLICY "draft_media_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'draft-media' AND public.is_admin());

-- public-media: world-readable for published images, admin-only writes
DROP POLICY IF EXISTS "public_media_public_read" ON storage.objects;
CREATE POLICY "public_media_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'public-media');

DROP POLICY IF EXISTS "public_media_admin_insert" ON storage.objects;
CREATE POLICY "public_media_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'public-media' AND public.is_admin());

DROP POLICY IF EXISTS "public_media_admin_update" ON storage.objects;
CREATE POLICY "public_media_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'public-media' AND public.is_admin());

DROP POLICY IF EXISTS "public_media_admin_delete" ON storage.objects;
CREATE POLICY "public_media_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'public-media' AND public.is_admin());
-- =============================================================================
-- Migration 0002: Know Your Orthodontist (CV) & Smile Gallery (Per-Case Publish)
-- =============================================================================

-- 1. Add editable Digital CV JSON config to doctor_profiles
ALTER TABLE public.doctor_profiles
  ADD COLUMN IF NOT EXISTS orthodontist_cv jsonb NOT NULL DEFAULT jsonb_build_object(
    'enabled', true,
    'heading', 'Know Your Orthodontist',
    'subtitle', 'Interactive Digital Curriculum Vitae — Qualifications, Specializations & Credentials',
    'orthodontic_focus', '',
    'clinical_highlights', '[]'::jsonb,
    'languages_spoken', '[]'::jsonb,
    'memberships_summary', ''
  );

-- 2. Create smile_cases table with individual draft/published status & consent lock
CREATE TABLE IF NOT EXISTS public.smile_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 180),
  treatment_type text NOT NULL DEFAULT '' CHECK (char_length(treatment_type) <= 180),
  category text NOT NULL DEFAULT 'Orthodontics' CHECK (
    category IN (
      'Orthodontics',
      'Clear Aligners',
      'Smile Designing',
      'Teeth Whitening',
      'Cosmetic Dentistry',
      'Dental Implants',
      'Restorative',
      'Other'
    )
  ),
  duration text NOT NULL DEFAULT '' CHECK (char_length(duration) <= 100),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1200),
  case_details text NOT NULL DEFAULT '' CHECK (char_length(case_details) <= 2500),
  before_image_url text NOT NULL DEFAULT '' CHECK (char_length(before_image_url) <= 1000),
  before_storage_path text NOT NULL DEFAULT '' CHECK (char_length(before_storage_path) <= 500),
  before_is_draft boolean NOT NULL DEFAULT false,
  after_image_url text NOT NULL DEFAULT '' CHECK (char_length(after_image_url) <= 1000),
  after_storage_path text NOT NULL DEFAULT '' CHECK (char_length(after_storage_path) <= 500),
  after_is_draft boolean NOT NULL DEFAULT false,
  additional_images jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  consent_confirmed boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Server-side privacy guarantee: a case can NEVER be published without consent confirmed.
  CONSTRAINT chk_smile_case_consent_before_publish CHECK (
    status <> 'published' OR consent_confirmed = true
  )
);

CREATE INDEX IF NOT EXISTS idx_smile_cases_public
  ON public.smile_cases(status, consent_confirmed, sort_order)
  WHERE status = 'published' AND consent_confirmed = true;

DROP TRIGGER IF EXISTS trg_smile_cases_updated_at ON public.smile_cases;
CREATE TRIGGER trg_smile_cases_updated_at
  BEFORE UPDATE ON public.smile_cases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.smile_cases ENABLE ROW LEVEL SECURITY;

-- Public visitors can ONLY read individually published & consented cases.
-- Draft cases and unconsented cases are completely hidden at the database layer.
DROP POLICY IF EXISTS "smile_cases_public_read" ON public.smile_cases;
CREATE POLICY "smile_cases_public_read" ON public.smile_cases
  FOR SELECT TO anon, authenticated
  USING ((status = 'published' AND consent_confirmed = true) OR public.is_admin());

DROP POLICY IF EXISTS "smile_cases_admin_write" ON public.smile_cases;
CREATE POLICY "smile_cases_admin_write" ON public.smile_cases
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Also ensure build_profile_snapshot includes orthodontist_cv for atomic CV publishing.
CREATE OR REPLACE FUNCTION public.build_profile_snapshot(p_profile_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_doctor jsonb;
  v_clinic jsonb;
  v_education jsonb;
  v_experience jsonb;
  v_specializations jsonb;
  v_achievements jsonb;
  v_gallery jsonb;
  v_social jsonb;
  v_cv jsonb;
BEGIN
  SELECT to_jsonb(dp) - 'updated_by' - 'singleton_key' - 'orthodontist_cv', dp.orthodontist_cv
  INTO v_doctor, v_cv
  FROM public.doctor_profiles dp
  WHERE dp.id = p_profile_id;

  IF v_doctor IS NULL THEN
    RAISE EXCEPTION 'Doctor profile not found';
  END IF;

  SELECT to_jsonb(cd) INTO v_clinic FROM public.clinic_details cd WHERE cd.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(e) ORDER BY e.sort_order ASC, e.updated_at ASC), '[]'::jsonb) INTO v_education FROM public.education e WHERE e.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.sort_order ASC, x.updated_at ASC), '[]'::jsonb) INTO v_experience FROM public.experience x WHERE x.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(s) ORDER BY s.sort_order ASC, s.updated_at ASC), '[]'::jsonb) INTO v_specializations FROM public.specializations s WHERE s.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(a) ORDER BY a.sort_order ASC, a.updated_at ASC), '[]'::jsonb) INTO v_achievements FROM public.achievements a WHERE a.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(g) ORDER BY g.sort_order ASC, g.created_at ASC), '[]'::jsonb) INTO v_gallery FROM public.gallery g WHERE g.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(sl) ORDER BY sl.sort_order ASC, sl.updated_at ASC), '[]'::jsonb) INTO v_social FROM public.social_links sl WHERE sl.profile_id = p_profile_id;

  RETURN jsonb_build_object(
    'doctor', v_doctor,
    'clinic', COALESCE(v_clinic, '{}'::jsonb),
    'education', v_education,
    'experience', v_experience,
    'specializations', v_specializations,
    'achievements', v_achievements,
    'gallery', v_gallery,
    'socialLinks', v_social,
    'orthodontistCv', COALESCE(v_cv, '{}'::jsonb)
  );
END;
$$;
-- =============================================================================
-- Migration 0003: Full-Site Text, Labels, Branding & Section Visibility Settings
-- =============================================================================

ALTER TABLE public.doctor_profiles
  ADD COLUMN IF NOT EXISTS site_settings jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE OR REPLACE FUNCTION public.build_profile_snapshot(p_profile_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_doctor jsonb;
  v_clinic jsonb;
  v_education jsonb;
  v_experience jsonb;
  v_specializations jsonb;
  v_achievements jsonb;
  v_gallery jsonb;
  v_social jsonb;
  v_cv jsonb;
  v_settings jsonb;
BEGIN
  SELECT
    to_jsonb(dp) - 'updated_by' - 'singleton_key' - 'orthodontist_cv' - 'site_settings',
    dp.orthodontist_cv,
    dp.site_settings
  INTO v_doctor, v_cv, v_settings
  FROM public.doctor_profiles dp
  WHERE dp.id = p_profile_id;

  IF v_doctor IS NULL THEN
    RAISE EXCEPTION 'Doctor profile not found';
  END IF;

  SELECT to_jsonb(cd) INTO v_clinic FROM public.clinic_details cd WHERE cd.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(e) ORDER BY e.sort_order ASC, e.updated_at ASC), '[]'::jsonb) INTO v_education FROM public.education e WHERE e.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.sort_order ASC, x.updated_at ASC), '[]'::jsonb) INTO v_experience FROM public.experience x WHERE x.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(s) ORDER BY s.sort_order ASC, s.updated_at ASC), '[]'::jsonb) INTO v_specializations FROM public.specializations s WHERE s.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(a) ORDER BY a.sort_order ASC, a.updated_at ASC), '[]'::jsonb) INTO v_achievements FROM public.achievements a WHERE a.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(g) ORDER BY g.sort_order ASC, g.created_at ASC), '[]'::jsonb) INTO v_gallery FROM public.gallery g WHERE g.profile_id = p_profile_id;
  SELECT COALESCE(jsonb_agg(to_jsonb(sl) ORDER BY sl.sort_order ASC, sl.updated_at ASC), '[]'::jsonb) INTO v_social FROM public.social_links sl WHERE sl.profile_id = p_profile_id;

  RETURN jsonb_build_object(
    'doctor', v_doctor,
    'clinic', COALESCE(v_clinic, '{}'::jsonb),
    'education', v_education,
    'experience', v_experience,
    'specializations', v_specializations,
    'achievements', v_achievements,
    'gallery', v_gallery,
    'socialLinks', v_social,
    'orthodontistCv', COALESCE(v_cv, '{}'::jsonb),
    'siteSettings', COALESCE(v_settings, '{}'::jsonb)
  );
END;
$$;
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
-- =============================================================================
-- Know Your Doctor — Clearly Marked Placeholder Seed Data
-- =============================================================================
-- Run this AFTER running 0001_initial_schema.sql.
-- NOTE: All values below are explicit placeholders and MUST be replaced via
-- the Admin Dashboard with verified real credentials before public launch.
--
-- To grant admin access after creating a user in Supabase Auth Dashboard:
--   INSERT INTO public.admins (user_id, email, display_name, role)
--   VALUES ('<AUTH_USER_UUID>', 'doctor@example.com', 'Dr. [Doctor Name]', 'owner');
-- =============================================================================

DO $$
DECLARE
  v_profile_id uuid;
  v_snapshot jsonb;
BEGIN
  INSERT INTO public.doctor_profiles (
    singleton_key,
    full_name,
    designation,
    qualifications_summary,
    years_of_experience,
    registration_number,
    hero_intro,
    portrait_url,
    portrait_alt,
    about_intro,
    philosophy,
    specialization_summary,
    patient_care_approach,
    professional_interests,
    meta_title,
    meta_description,
    is_placeholder
  )
  VALUES (
    true,
    'Dr. [Doctor Name]',
    'Dentist / Dental Surgeon',
    '[BDS / MDS — Placeholder]',
    '[X]+ Years',
    '[Dental Council Reg. No. Placeholder]',
    'Calm, transparent, evidence-based dental care tailored to your comfort and long-term oral health.',
    '/images/placeholder-doctor.jpg',
    'Placeholder professional portrait of a dentist',
    'Dr. [Doctor Name] practices at [Clinic Name] with a focus on unhurried consultations, clear explanations, and conservative treatment planning. [Replace with verified clinical biography.]',
    'Clear explanations, gentle technique, and preventive-first dentistry build lifelong confidence and trust between doctor and patient.',
    'General, Restorative & Preventive Dentistry (Placeholder)',
    'Every consultation begins by listening to your goals and concerns, outlining clear options with honest expectations, and prioritizing comfort at every step.',
    ARRAY['Preventive Dentistry (Placeholder)', 'Restorative Care (Placeholder)', 'Patient Education (Placeholder)', 'Minimally Invasive Techniques (Placeholder)'],
    'Dr. [Doctor Name] — Know Your Doctor | Dentist Portfolio',
    'Explore qualifications, treatments, clinic hours, and contact information for Dr. [Doctor Name] at [Clinic Name].',
    true
  )
  ON CONFLICT (singleton_key) DO UPDATE SET updated_at = now()
  RETURNING id INTO v_profile_id;

  INSERT INTO public.clinic_details (
    profile_id,
    clinic_name,
    tagline,
    address_line,
    city_state_zip,
    phone,
    whatsapp,
    email,
    google_maps_url,
    map_embed_url,
    opening_hours,
    weekly_holidays,
    appointment_note
  )
  VALUES (
    v_profile_id,
    '[Clinic Name]',
    'Thoughtful dental care in a calm, modern setting (Placeholder)',
    '[Clinic Street Address, Building / Floor Placeholder]',
    '[City, State, Postal Code]',
    '+91 00000 00000',
    '910000000000',
    'clinic@example.com',
    'https://maps.google.com/?q=dental+clinic',
    '',
    '[
      {"day": "Monday – Friday", "hours": "09:30 AM – 01:30 PM, 04:00 PM – 08:00 PM", "closed": false},
      {"day": "Saturday", "hours": "09:30 AM – 02:00 PM", "closed": false},
      {"day": "Sunday", "hours": "Closed", "closed": true}
    ]'::jsonb,
    'Sunday (Placeholder)',
    'Submitting an appointment enquiry does not confirm an appointment. Our clinic desk will reach out to confirm date and time availability.'
  )
  ON CONFLICT (profile_id) DO NOTHING;

  IF NOT EXISTS (SELECT 1 FROM public.education WHERE profile_id = v_profile_id) THEN
    INSERT INTO public.education (profile_id, degree, institution, university, graduation_year, certifications, sort_order)
    VALUES
      (v_profile_id, '[Degree Placeholder, e.g. BDS]', '[Dental College Name Placeholder]', '[University Name Placeholder]', '[Year]', '[Optional Additional Certification Placeholder]', 1),
      (v_profile_id, '[Postgraduate / Fellowship Placeholder]', '[Institution Name Placeholder]', '[University / Body Placeholder]', '[Year]', '[Optional Honors or Focus Area Placeholder]', 2);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.experience WHERE profile_id = v_profile_id) THEN
    INSERT INTO public.experience (profile_id, organization, position, duration, location, responsibilities, is_current, sort_order)
    VALUES
      (v_profile_id, '[Clinic Name]', 'Principal Dentist / Dental Surgeon (Placeholder)', '[Start Year] – Present', '[City Placeholder]', ARRAY['Comprehensive oral examinations and treatment planning (Placeholder)', 'Patient education and preventive care programs (Placeholder)', 'Clinical sterilization and quality oversight (Placeholder)'], true, 1),
      (v_profile_id, '[Previous Clinic / Hospital Placeholder]', 'Associate Dental Surgeon (Placeholder)', '[Start Year] – [End Year]', '[City Placeholder]', ARRAY['Routine restorative and endodontic procedures (Placeholder)', 'Collaborative multidisciplinary patient care (Placeholder)'], false, 2);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.specializations WHERE profile_id = v_profile_id) THEN
    INSERT INTO public.specializations (profile_id, title, category, description, icon_name, sort_order)
    VALUES
      (v_profile_id, 'General Dentistry', 'Core Care', 'Routine check-ups, digital diagnostics, gentle cleanings, and conservative fillings tailored to long-term oral health.', 'Stethoscope', 1),
      (v_profile_id, 'Root Canal Treatment', 'Endodontics', 'Precision-guided care designed to preserve natural teeth while prioritizing patient comfort throughout every visit.', 'ShieldCheck', 2),
      (v_profile_id, 'Dental Implants', 'Restorative', 'Durable tooth-replacement options planned around bone health, bite harmony, and natural aesthetics.', 'Layers', 3),
      (v_profile_id, 'Cosmetic Dentistry', 'Aesthetics', 'Conservative enhancements that respect natural tooth structure and complement your individual smile.', 'Sparkles', 4),
      (v_profile_id, 'Teeth Whitening', 'Aesthetics', 'Clinician-supervised brightening protocols aimed at safe, balanced, and natural-looking shade improvement.', 'Sun', 5),
      (v_profile_id, 'Orthodontics', 'Alignment', 'Personalized alignment consultations for children, teens, and adults using modern orthodontic options.', 'AlignCenter', 6),
      (v_profile_id, 'Smile Designing', 'Aesthetics', 'Thoughtful digital planning to harmonize proportion, symmetry, and dental function before treatment begins.', 'Smile', 7),
      (v_profile_id, 'Preventive Dental Care', 'Prevention', 'Proactive oral hygiene coaching, sealants, and scheduled screenings to prevent concerns early.', 'HeartPulse', 8);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.achievements WHERE profile_id = v_profile_id) THEN
    INSERT INTO public.achievements (profile_id, title, category, issuer, year, description, sort_order)
    VALUES
      (v_profile_id, '[Sample Professional Award Placeholder]', 'Award', '[Issuing Body Placeholder]', '[Year]', '[Add verified recognition or clinical honor details.]', 1),
      (v_profile_id, '[Sample Continuing Education Certification]', 'Certification', '[Training Institute Placeholder]', '[Year]', 'Add hands-on courses, fellowship certificates, or clinical workshops.', 2),
      (v_profile_id, '[Sample Dental Association Membership]', 'Membership', '[Association Name Placeholder]', '[Year]', 'List active memberships in recognized dental associations.', 3);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.gallery WHERE profile_id = v_profile_id) THEN
    INSERT INTO public.gallery (profile_id, title, category, caption, image_url, is_draft_asset, consent_confirmed, sort_order)
    VALUES
      (v_profile_id, 'Modern Treatment Suite (Placeholder)', 'Equipment', 'Illustrative clinic operatory photograph (placeholder).', '/images/placeholder-suite.jpg', false, true, 1),
      (v_profile_id, 'Calm Reception Lounge (Placeholder)', 'Clinic', 'Illustrative patient waiting lounge photograph (placeholder).', '/images/placeholder-lounge.jpg', false, true, 2);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.social_links WHERE profile_id = v_profile_id) THEN
    INSERT INTO public.social_links (profile_id, platform, label, url, sort_order)
    VALUES
      (v_profile_id, 'LinkedIn', 'Professional Profile (Placeholder)', 'https://linkedin.com', 1),
      (v_profile_id, 'Instagram', 'Clinic Updates (Placeholder)', 'https://instagram.com', 2);
  END IF;

  -- Create initial published snapshot so the public website immediately works
  IF NOT EXISTS (SELECT 1 FROM public.published_profiles WHERE profile_id = v_profile_id) THEN
    v_snapshot := public.build_profile_snapshot(v_profile_id);

    INSERT INTO public.published_profiles (profile_id, version_number, snapshot, publish_note, is_current, published_at)
    VALUES (v_profile_id, 1, v_snapshot, 'Initial placeholder profile', true, now());

    INSERT INTO public.profile_drafts (profile_id, has_unpublished_changes, draft_snapshot, last_saved_note, updated_at)
    VALUES (v_profile_id, false, v_snapshot, 'Synced with initial published placeholder', now())
    ON CONFLICT (profile_id) DO NOTHING;
  END IF;
END;
$$;
