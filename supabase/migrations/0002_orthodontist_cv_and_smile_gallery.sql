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
