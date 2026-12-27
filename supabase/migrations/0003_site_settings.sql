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
