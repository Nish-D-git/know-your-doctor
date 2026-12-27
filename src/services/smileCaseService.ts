import { PLACEHOLDER_SMILE_CASES } from '@/data/placeholderProfile';
import { env } from '@/lib/env';
import { getSupabaseClient } from '@/lib/supabase';
import { createDraftSignedUrl, promoteDraftAssetToPublic } from '@/services/storageService';
import type { SmileCaseItem } from '@/types/portfolio';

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
 * Fetches ONLY individually published & consent-confirmed Smile Cases for the public website.
 */
export async function fetchPublishedSmileCases(): Promise<SmileCaseItem[]> {
  if (!env.isSupabaseConfigured) {
    try {
      const res = await fetch('/api/public/smile-cases', { cache: 'no-store' });
      if (res.ok) {
        const payload = (await res.json()) as { items?: SmileCaseItem[] };
        return payload.items ?? [];
      }
    } catch {
      // Static fallback without backend
    }
    return PLACEHOLDER_SMILE_CASES;
  }

  const supabase = getSupabaseClient();
  if (!supabase) return PLACEHOLDER_SMILE_CASES;

  const { data, error } = await supabase
    .from('smile_cases')
    .select('*')
    .eq('status', 'published')
    .eq('consent_confirmed', true)
    .order('sort_order', { ascending: true });

  if (error || !data) return PLACEHOLDER_SMILE_CASES;
  return data as SmileCaseItem[];
}

export async function fetchAdminSmileCases(): Promise<SmileCaseItem[]> {
  if (!env.isSupabaseConfigured) {
    const payload = await localJson<{ items: SmileCaseItem[] }>('/api/admin/smile-cases');
    return payload.items ?? [];
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('smile_cases')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) throw new Error(error.message);
  const items = (data ?? []) as SmileCaseItem[];

  // Resolve short-lived signed preview URLs for private draft images
  return Promise.all(
    items.map(async (item) => {
      const copy = { ...item };
      if (copy.before_is_draft && copy.before_storage_path) {
        const signed = await createDraftSignedUrl(copy.before_storage_path);
        if (signed) copy.before_image_url = signed;
      }
      if (copy.after_is_draft && copy.after_storage_path) {
        const signed = await createDraftSignedUrl(copy.after_storage_path);
        if (signed) copy.after_image_url = signed;
      }
      return copy;
    })
  );
}

export async function createSmileCaseDraft(input: Omit<SmileCaseItem, 'id'>): Promise<SmileCaseItem> {
  if (!env.isSupabaseConfigured) {
    const payload = await localJson<{ item: SmileCaseItem }>('/api/admin/smile-cases', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return payload.item;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('smile_cases')
    .insert({ ...input, status: 'draft' })
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Could not create case draft.');
  return data as SmileCaseItem;
}

export async function updateSmileCaseDraft(item: SmileCaseItem): Promise<SmileCaseItem> {
  if (!env.isSupabaseConfigured) {
    const payload = await localJson<{ item: SmileCaseItem }>(
      `/api/admin/smile-cases/${encodeURIComponent(item.id)}`,
      { method: 'PUT', body: JSON.stringify(item) }
    );
    return payload.item;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('smile_cases')
    .update({
      title: item.title,
      treatment_type: item.treatment_type,
      category: item.category,
      duration: item.duration,
      description: item.description,
      case_details: item.case_details,
      before_image_url: item.before_image_url,
      before_storage_path: item.before_storage_path,
      before_is_draft: item.before_is_draft,
      after_image_url: item.after_image_url,
      after_storage_path: item.after_storage_path,
      after_is_draft: item.after_is_draft,
      additional_images: item.additional_images,
      consent_confirmed: item.consent_confirmed,
      status: item.consent_confirmed ? item.status : 'draft',
    })
    .eq('id', item.id)
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Could not save case draft.');
  return data as SmileCaseItem;
}

export async function publishSmileCase(item: SmileCaseItem): Promise<SmileCaseItem> {
  if (!item.consent_confirmed) {
    throw new Error('Documented patient consent must be confirmed before publishing.');
  }
  if (!item.before_image_url || !item.after_image_url) {
    throw new Error('Please upload both Before and After photographs before publishing.');
  }

  if (!env.isSupabaseConfigured) {
    const payload = await localJson<{ item: SmileCaseItem }>(
      `/api/admin/smile-cases/${encodeURIComponent(item.id)}/publish`,
      { method: 'POST', body: JSON.stringify({ item }) }
    );
    return payload.item;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const promoted = structuredClone(item);
  if (promoted.before_is_draft && promoted.before_storage_path) {
    const res = await promoteDraftAssetToPublic(promoted.before_storage_path, 'cases');
    promoted.before_image_url = res.publicUrl;
    promoted.before_storage_path = res.publicPath;
    promoted.before_is_draft = false;
  }
  if (promoted.after_is_draft && promoted.after_storage_path) {
    const res = await promoteDraftAssetToPublic(promoted.after_storage_path, 'cases');
    promoted.after_image_url = res.publicUrl;
    promoted.after_storage_path = res.publicPath;
    promoted.after_is_draft = false;
  }
  for (const extra of promoted.additional_images) {
    if (extra.is_draft && extra.storage_path) {
      const res = await promoteDraftAssetToPublic(extra.storage_path, 'cases');
      extra.url = res.publicUrl;
      extra.storage_path = res.publicPath;
      extra.is_draft = false;
    }
  }

  const { data, error } = await supabase
    .from('smile_cases')
    .update({
      title: promoted.title,
      treatment_type: promoted.treatment_type,
      category: promoted.category,
      duration: promoted.duration,
      description: promoted.description,
      case_details: promoted.case_details,
      before_image_url: promoted.before_image_url,
      before_storage_path: promoted.before_storage_path,
      before_is_draft: false,
      after_image_url: promoted.after_image_url,
      after_storage_path: promoted.after_storage_path,
      after_is_draft: false,
      additional_images: promoted.additional_images,
      consent_confirmed: true,
      status: 'published',
      published_at: new Date().toISOString(),
    })
    .eq('id', promoted.id)
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Could not publish case.');
  return data as SmileCaseItem;
}

export async function unpublishSmileCase(id: string): Promise<SmileCaseItem> {
  if (!env.isSupabaseConfigured) {
    const payload = await localJson<{ item: SmileCaseItem }>(
      `/api/admin/smile-cases/${encodeURIComponent(id)}/unpublish`,
      { method: 'POST' }
    );
    return payload.item;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('smile_cases')
    .update({ status: 'draft' })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Could not unpublish case.');
  return data as SmileCaseItem;
}

export async function deleteSmileCase(id: string): Promise<void> {
  if (!env.isSupabaseConfigured) {
    await localJson(`/api/admin/smile-cases/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('smile_cases').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
