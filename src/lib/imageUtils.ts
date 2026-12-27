const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB limit before compression (stays well inside Supabase 5 MB bucket limit & 1 GB quota)

/**
 * Validates actual file signature bytes (magic numbers) so renamed scripts or
 * spoofed Content-Type headers are rejected before upload.
 */
async function detectImageSignature(file: File): Promise<'jpeg' | 'png' | 'webp' | null> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (header.length < 12) return null;

  // JPEG: FF D8 FF
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return 'png';
  }
  // WEBP: "RIFF" .... "WEBP"
  const riff =
    header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46;
  const webp =
    header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50;
  if (riff && webp) {
    return 'webp';
  }

  return null;
}

export interface ValidatedImageResult {
  blob: Blob;
  contentType: string;
  extension: string;
  width: number;
  height: number;
}

/**
 * Validates file size, extension, MIME type, and magic bytes, then re-encodes
 * via canvas to strip embedded EXIF/metadata and optimize dimensions for fast loading.
 */
export async function validateAndOptimizeImage(
  file: File,
  maxDimension = 1600
): Promise<ValidatedImageResult> {
  if (file.size === 0) {
    throw new Error('Selected file is empty.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image must be smaller than 4 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error('Only JPG, PNG, and WebP images are permitted.');
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported image MIME type. Please upload JPG, PNG, or WebP.');
  }

  const signature = await detectImageSignature(file);
  if (!signature) {
    throw new Error('File content does not match a valid JPG, PNG, or WebP image.');
  }

  const bitmap = await createImageBitmap(file);
  try {
    let targetW = bitmap.width;
    let targetH = bitmap.height;
    if (targetW < 100 || targetH < 100) {
      throw new Error('Image resolution is too small (minimum 100×100 pixels).');
    }
    if (targetW > maxDimension || targetH > maxDimension) {
      const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to process image in this browser.');
    }
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    // Re-encoding strips metadata (EXIF/GPS) and shrinks file size for free-tier storage.
    const outputType = 'image/webp';
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Failed to optimize image.'));
        },
        outputType,
        0.86
      );
    });

    return {
      blob,
      contentType: outputType,
      extension: 'webp',
      width: targetW,
      height: targetH,
    };
  } finally {
    bitmap.close();
  }
}
