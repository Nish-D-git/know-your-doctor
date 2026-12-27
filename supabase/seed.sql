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
