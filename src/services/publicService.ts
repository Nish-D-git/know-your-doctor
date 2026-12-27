import { PLACEHOLDER_PORTFOLIO } from '@/data/placeholderProfile';
import { env } from '@/lib/env';
import { getSupabaseClient } from '@/lib/supabase';
import { appointmentEnquirySchema } from '@/lib/validation';
import type { AppointmentEnquiryInput, PortfolioSnapshot, PublishedRecord } from '@/types/portfolio';

export interface PublicProfileResult {
  data: PortfolioSnapshot;
  source: 'supabase' | 'local' | 'placeholder';
  publishedAt: string | null;
  versionNumber: number | null;
  error: string | null;
}

/**
 * Fetches ONLY the currently published profile snapshot.
 * Uses Supabase when configured; otherwise checks local server (/api/public/profile).
 * Draft/working tables are never queried from the public website.
 */
export async function fetchPublishedProfile(): Promise<PublicProfileResult> {
  if (!env.isSupabaseConfigured) {
    try {
      const res = await fetch('/api/public/profile', { cache: 'no-store' });
      if (res.ok) {
        const payload = (await res.json()) as {
          data: PortfolioSnapshot;
          publishedAt: string | null;
          versionNumber: number | null;
        };
        return {
          data: payload.data,
          source: 'local',
          publishedAt: payload.publishedAt,
          versionNumber: payload.versionNumber,
          error: null,
        };
      }
    } catch {
      // Fall through to placeholder when hosted statically without a backend
    }

    return {
      data: PLACEHOLDER_PORTFOLIO,
      source: 'placeholder',
      publishedAt: null,
      versionNumber: null,
      error: null,
    };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      data: PLACEHOLDER_PORTFOLIO,
      source: 'placeholder',
      publishedAt: null,
      versionNumber: null,
      error: null,
    };
  }

  const { data, error } = await supabase
    .from('published_profiles')
    .select('id, profile_id, version_number, snapshot, publish_note, is_current, published_at')
    .eq('is_current', true)
    .order('published_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return {
      data: PLACEHOLDER_PORTFOLIO,
      source: 'placeholder',
      publishedAt: null,
      versionNumber: null,
      error: 'Unable to reach the live clinic database right now. Showing placeholder preview information.',
    };
  }

  if (!data) {
    return {
      data: PLACEHOLDER_PORTFOLIO,
      source: 'placeholder',
      publishedAt: null,
      versionNumber: null,
      error: null,
    };
  }

  const record = data as PublishedRecord;
  return {
    data: record.snapshot,
    source: 'supabase',
    publishedAt: record.published_at,
    versionNumber: record.version_number,
    error: null,
  };
}

/**
 * Submits a patient appointment enquiry.
 * Validates input strictly with Zod before sending.
 */
export async function submitAppointmentEnquiry(
  input: AppointmentEnquiryInput
): Promise<{ ok: boolean; error?: string }> {
  const parsed = appointmentEnquirySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Please check your enquiry details.' };
  }

  if (!env.isSupabaseConfigured) {
    try {
      const res = await fetch('/api/public/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      if (res.ok) return { ok: true };
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: errData.error ?? 'Could not submit enquiry.' };
    } catch {
      return {
        ok: false,
        error:
          'Online enquiries are not connected yet. Please call or message via WhatsApp instead.',
      };
    }
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, error: 'Database client is unavailable.' };
  }

  const { error } = await supabase.from('appointment_enquiries').insert({
    patient_name: parsed.data.patient_name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    preferred_date: parsed.data.preferred_date,
    preferred_time: parsed.data.preferred_time,
    treatment_interest: parsed.data.treatment_interest,
    message: parsed.data.message,
    status: 'new',
  });

  if (error) {
    return {
      ok: false,
      error: 'We could not send your enquiry right now. Please try calling or using WhatsApp.',
    };
  }

  return { ok: true };
}
