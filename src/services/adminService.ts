import { env } from '@/lib/env';
import { getSupabaseClient } from '@/lib/supabase';
import { createDraftSignedUrl, promoteDraftAssetToPublic } from '@/services/storageService';
import type {
  AppointmentEnquiryRecord,
  DraftMetadata,
  PortfolioSnapshot,
  PublishedRecord,
} from '@/types/portfolio';

export interface AdminWorkspaceState {
  profileId: string;
  draft: PortfolioSnapshot;
  metadata: DraftMetadata;
  signedPreviewUrls: {
    portrait?: string;
    gallery: Record<string, string>;
  };
}

async function localJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  const payload = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error ?? `Request failed (${res.status}).`);
  }
  return payload;
}

/**
 * Loads the authenticated admin's working/draft workspace.
 */
export async function loadAdminWorkspace(): Promise<AdminWorkspaceState> {
  if (!env.isSupabaseConfigured) {
    return localJson<AdminWorkspaceState>('/api/admin/workspace');
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const [
    profileRes,
    clinicRes,
    educationRes,
    experienceRes,
    specializationsRes,
    achievementsRes,
    galleryRes,
    socialRes,
    draftMetaRes,
    publishedRes,
  ] = await Promise.all([
    supabase.from('doctor_profiles').select('*').eq('singleton_key', true).single(),
    supabase.from('clinic_details').select('*').limit(1).maybeSingle(),
    supabase.from('education').select('*').order('sort_order', { ascending: true }),
    supabase.from('experience').select('*').order('sort_order', { ascending: true }),
    supabase.from('specializations').select('*').order('sort_order', { ascending: true }),
    supabase.from('achievements').select('*').order('sort_order', { ascending: true }),
    supabase.from('gallery').select('*').order('sort_order', { ascending: true }),
    supabase.from('social_links').select('*').order('sort_order', { ascending: true }),
    supabase.from('profile_drafts').select('*').limit(1).maybeSingle(),
    supabase
      .from('published_profiles')
      .select('id, version_number, published_at, is_current')
      .eq('is_current', true)
      .limit(1)
      .maybeSingle(),
  ]);

  if (profileRes.error || !profileRes.data) {
    throw new Error(
      profileRes.error?.message ??
        'Doctor profile row not found. Run supabase/migrations/0001_initial_schema.sql and supabase/seed.sql first.'
    );
  }

  const doctor = profileRes.data;
  const orthodontistCv = (doctor.orthodontist_cv as PortfolioSnapshot['orthodontistCv']) ?? undefined;
  const siteSettings = (doctor.site_settings as PortfolioSnapshot['siteSettings']) ?? undefined;
  const clinic = clinicRes.data ?? {
    clinic_name: '[Clinic Name]',
    tagline: '',
    address_line: '',
    city_state_zip: '',
    phone: '',
    whatsapp: '',
    email: '',
    google_maps_url: '',
    map_embed_url: '',
    opening_hours: [],
    weekly_holidays: '',
    appointment_note:
      'Submitting an enquiry does not confirm an appointment. Our clinic team will contact you to confirm availability.',
  };

  const gallery = (galleryRes.data ?? []) as PortfolioSnapshot['gallery'];
  const gallerySigned: Record<string, string> = {};

  await Promise.all(
    gallery.map(async (item) => {
      if (item.is_draft_asset && item.storage_path) {
        const signed = await createDraftSignedUrl(item.storage_path);
        if (signed) gallerySigned[item.id] = signed;
      }
    })
  );

  let signedPortrait: string | undefined;
  if (doctor.portrait_is_draft && doctor.portrait_storage_path) {
    signedPortrait = await createDraftSignedUrl(doctor.portrait_storage_path);
  }

  const draftMeta = draftMetaRes.data;
  const published = publishedRes.data;

  return {
    profileId: doctor.id as string,
    draft: {
      doctor,
      clinic,
      education: educationRes.data ?? [],
      experience: experienceRes.data ?? [],
      specializations: specializationsRes.data ?? [],
      achievements: achievementsRes.data ?? [],
      gallery,
      socialLinks: socialRes.data ?? [],
      orthodontistCv,
      siteSettings,
    } as PortfolioSnapshot,
    metadata: {
      hasUnpublishedChanges: Boolean(draftMeta?.has_unpublished_changes),
      lastSavedNote: (draftMeta?.last_saved_note as string) ?? '',
      draftUpdatedAt: (draftMeta?.updated_at as string) ?? (doctor.updated_at as string) ?? null,
      lastPublishedAt: (published?.published_at as string) ?? null,
      publishedVersion: (published?.version_number as number) ?? null,
      isPublished: Boolean(published),
    },
    signedPreviewUrls: {
      portrait: signedPortrait,
      gallery: gallerySigned,
    },
  };
}

/**
 * Saves all edits to the PRIVATE working/draft store.
 * Public visitors are NOT affected until publishDraft() is called.
 */
export async function saveDraft(
  profileId: string,
  draft: PortfolioSnapshot,
  note = 'Saved draft changes'
): Promise<void> {
  if (!env.isSupabaseConfigured) {
    await localJson('/api/admin/draft', {
      method: 'PUT',
      body: JSON.stringify({ draft, note }),
    });
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id ?? null;

  const { error: doctorErr } = await supabase
    .from('doctor_profiles')
    .update({
      full_name: draft.doctor.full_name,
      designation: draft.doctor.designation,
      qualifications_summary: draft.doctor.qualifications_summary,
      years_of_experience: draft.doctor.years_of_experience,
      registration_number: draft.doctor.registration_number,
      hero_intro: draft.doctor.hero_intro,
      portrait_url: draft.doctor.portrait_url,
      portrait_storage_path: draft.doctor.portrait_storage_path,
      portrait_is_draft: draft.doctor.portrait_is_draft,
      portrait_alt: draft.doctor.portrait_alt,
      about_intro: draft.doctor.about_intro,
      philosophy: draft.doctor.philosophy,
      specialization_summary: draft.doctor.specialization_summary,
      patient_care_approach: draft.doctor.patient_care_approach,
      professional_interests: draft.doctor.professional_interests,
      meta_title: draft.doctor.meta_title,
      meta_description: draft.doctor.meta_description,
      is_placeholder: draft.doctor.is_placeholder,
      orthodontist_cv: draft.orthodontistCv ?? undefined,
      site_settings: draft.siteSettings ?? undefined,
      updated_by: userId,
    })
    .eq('id', profileId);

  if (doctorErr) throw new Error(`Failed to save doctor profile: ${doctorErr.message}`);

  const { error: clinicErr } = await supabase.from('clinic_details').upsert(
    {
      profile_id: profileId,
      clinic_name: draft.clinic.clinic_name,
      tagline: draft.clinic.tagline,
      address_line: draft.clinic.address_line,
      city_state_zip: draft.clinic.city_state_zip,
      phone: draft.clinic.phone,
      whatsapp: draft.clinic.whatsapp,
      email: draft.clinic.email,
      google_maps_url: draft.clinic.google_maps_url,
      map_embed_url: draft.clinic.map_embed_url,
      opening_hours: draft.clinic.opening_hours,
      weekly_holidays: draft.clinic.weekly_holidays,
      appointment_note: draft.clinic.appointment_note,
    },
    { onConflict: 'profile_id' }
  );

  if (clinicErr) throw new Error(`Failed to save clinic details: ${clinicErr.message}`);

  const replaceList = async (table: string, rows: Record<string, unknown>[]) => {
    const { error: delErr } = await supabase.from(table).delete().eq('profile_id', profileId);
    if (delErr) throw new Error(`Failed to update ${table}: ${delErr.message}`);
    if (rows.length === 0) return;
    const { error: insErr } = await supabase.from(table).insert(rows);
    if (insErr) throw new Error(`Failed to insert ${table}: ${insErr.message}`);
  };

  await Promise.all([
    replaceList(
      'education',
      draft.education.map((item, idx) => ({
        profile_id: profileId,
        degree: item.degree,
        institution: item.institution,
        university: item.university,
        graduation_year: item.graduation_year,
        certifications: item.certifications,
        sort_order: idx + 1,
      }))
    ),
    replaceList(
      'experience',
      draft.experience.map((item, idx) => ({
        profile_id: profileId,
        organization: item.organization,
        position: item.position,
        duration: item.duration,
        location: item.location,
        responsibilities: item.responsibilities,
        is_current: item.is_current,
        sort_order: idx + 1,
      }))
    ),
    replaceList(
      'specializations',
      draft.specializations.map((item, idx) => ({
        profile_id: profileId,
        title: item.title,
        category: item.category,
        description: item.description,
        icon_name: item.icon_name,
        sort_order: idx + 1,
      }))
    ),
    replaceList(
      'achievements',
      draft.achievements.map((item, idx) => ({
        profile_id: profileId,
        title: item.title,
        category: item.category,
        issuer: item.issuer,
        year: item.year,
        description: item.description,
        sort_order: idx + 1,
      }))
    ),
    replaceList(
      'gallery',
      draft.gallery.map((item, idx) => ({
        profile_id: profileId,
        title: item.title,
        category: item.category,
        caption: item.caption,
        image_url: item.image_url,
        storage_path: item.storage_path,
        is_draft_asset: item.is_draft_asset,
        consent_confirmed: item.consent_confirmed,
        sort_order: idx + 1,
      }))
    ),
    replaceList(
      'social_links',
      draft.socialLinks.map((item, idx) => ({
        profile_id: profileId,
        platform: item.platform,
        label: item.label,
        url: item.url,
        sort_order: idx + 1,
      }))
    ),
  ]);

  const { error: metaErr } = await supabase.from('profile_drafts').upsert(
    {
      profile_id: profileId,
      has_unpublished_changes: true,
      draft_snapshot: draft,
      last_saved_note: note.slice(0, 300),
      updated_by: userId,
    },
    { onConflict: 'profile_id' }
  );

  if (metaErr) throw new Error(`Failed to update draft status: ${metaErr.message}`);
}

/**
 * Publishes the current draft atomically.
 */
export async function publishDraft(
  profileId: string,
  draft: PortfolioSnapshot,
  publishNote = 'Published profile update'
): Promise<PublishedRecord> {
  if (!env.isSupabaseConfigured) {
    return localJson<PublishedRecord>('/api/admin/publish', {
      method: 'POST',
      body: JSON.stringify({ draft, publishNote }),
    });
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const promotedDraft: PortfolioSnapshot = structuredClone(draft);

  if (promotedDraft.doctor.portrait_is_draft && promotedDraft.doctor.portrait_storage_path) {
    const promoted = await promoteDraftAssetToPublic(
      promotedDraft.doctor.portrait_storage_path,
      'portraits'
    );
    promotedDraft.doctor.portrait_url = promoted.publicUrl;
    promotedDraft.doctor.portrait_storage_path = promoted.publicPath;
    promotedDraft.doctor.portrait_is_draft = false;
  }

  for (const item of promotedDraft.gallery) {
    if (item.is_draft_asset && item.storage_path) {
      const promoted = await promoteDraftAssetToPublic(item.storage_path, 'gallery');
      item.image_url = promoted.publicUrl;
      item.storage_path = promoted.publicPath;
      item.is_draft_asset = false;
    }
  }

  await saveDraft(profileId, promotedDraft, publishNote);

  const { data, error } = await supabase.rpc('publish_current_draft', {
    p_publish_note: publishNote,
  });

  if (error || !data) {
    throw new Error(`Atomic publish failed: ${error?.message ?? 'Unknown error'}`);
  }

  return data as PublishedRecord;
}

/**
 * Discards unpublished working changes and restores from the currently live snapshot.
 */
export async function discardDraft(): Promise<void> {
  if (!env.isSupabaseConfigured) {
    await localJson('/api/admin/discard', { method: 'POST' });
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.rpc('discard_current_draft');
  if (error) {
    throw new Error(`Failed to discard draft: ${error.message}`);
  }
}

export async function fetchEnquiries(): Promise<AppointmentEnquiryRecord[]> {
  if (!env.isSupabaseConfigured) {
    const payload = await localJson<{ items: AppointmentEnquiryRecord[] }>('/api/admin/enquiries');
    return payload.items ?? [];
  }

  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('appointment_enquiries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw new Error(error.message);
  return (data ?? []) as AppointmentEnquiryRecord[];
}

export async function updateEnquiryStatus(
  id: string,
  status: AppointmentEnquiryRecord['status']
): Promise<void> {
  if (!env.isSupabaseConfigured) {
    await localJson(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('appointment_enquiries')
    .update({ status })
    .eq('id', id);

  if (error) throw new Error(error.message);
}

export async function deleteEnquiry(id: string): Promise<void> {
  if (!env.isSupabaseConfigured) {
    await localJson(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('appointment_enquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
