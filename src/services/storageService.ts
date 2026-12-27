import { env } from '@/lib/env';
import { validateAndOptimizeImage } from '@/lib/imageUtils';
import { getSupabaseClient } from '@/lib/supabase';

export const DRAFT_BUCKET = 'draft-media';
export const PUBLIC_BUCKET = 'public-media';

function randomAssetName(extension: string): string {
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${id}.${extension}`;
}

export interface UploadedDraftAsset {
  storagePath: string;
  previewUrl: string;
  isDraftAsset: true;
}

/**
 * Validates, optimizes (strips EXIF, re-encodes to WebP), and uploads an image to
 * private draft storage (local disk via /api/admin/upload or Supabase private bucket).
 */
export async function uploadDraftImage(
  file: File,
  folder: 'portraits' | 'gallery' | 'cases'
): Promise<UploadedDraftAsset> {
  const optimized = await validateAndOptimizeImage(file, folder === 'portraits' ? 1200 : 1600);

  if (!env.isSupabaseConfigured) {
    const res = await fetch(`/api/admin/upload?folder=${encodeURIComponent(folder)}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': optimized.contentType },
      body: optimized.blob,
    });
    const payload = (await res.json().catch(() => ({}))) as UploadedDraftAsset & { error?: string };
    if (!res.ok || !payload.previewUrl) {
      throw new Error(payload.error ?? 'Upload failed.');
    }
    return {
      storagePath: payload.storagePath,
      previewUrl: payload.previewUrl,
      isDraftAsset: true,
    };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const path = `${folder}/${randomAssetName(optimized.extension)}`;
  const { error: uploadError } = await supabase.storage
    .from(DRAFT_BUCKET)
    .upload(path, optimized.blob, {
      contentType: optimized.contentType,
      upsert: false,
      cacheControl: '3600',
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const previewUrl = await createDraftSignedUrl(path);
  return {
    storagePath: path,
    previewUrl,
    isDraftAsset: true,
  };
}

/**
 * Creates a short-lived signed URL so only the authenticated admin can preview draft images.
 */
export async function createDraftSignedUrl(storagePath: string, expiresInSeconds = 3600): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase || !storagePath) return '';

  const { data, error } = await supabase.storage
    .from(DRAFT_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    return '';
  }
  return data.signedUrl;
}

/**
 * Promotes a private draft image to the public read-only `public-media` bucket during Publish.
 */
export async function promoteDraftAssetToPublic(
  draftPath: string,
  folder: 'portraits' | 'gallery' | 'cases'
): Promise<{ publicUrl: string; publicPath: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data: blob, error: downloadError } = await supabase.storage
    .from(DRAFT_BUCKET)
    .download(draftPath);

  if (downloadError || !blob) {
    throw new Error(`Could not prepare draft image for publishing: ${downloadError?.message ?? 'Missing file'}`);
  }

  const ext = draftPath.split('.').pop()?.toLowerCase() || 'webp';
  const publicPath = `${folder}/${randomAssetName(ext)}`;

  const { error: uploadError } = await supabase.storage
    .from(PUBLIC_BUCKET)
    .upload(publicPath, blob, {
      contentType: blob.type || 'image/webp',
      upsert: false,
      cacheControl: '31536000',
    });

  if (uploadError) {
    throw new Error(`Could not publish image: ${uploadError.message}`);
  }

  const { data: urlData } = supabase.storage.from(PUBLIC_BUCKET).getPublicUrl(publicPath);
  return {
    publicUrl: urlData.publicUrl,
    publicPath,
  };
}

export async function deleteDraftAsset(storagePath: string): Promise<void> {
  if (!storagePath || !env.isSupabaseConfigured) return;
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.storage.from(DRAFT_BUCKET).remove([storagePath]);
}
