import { useRef, useState, type ChangeEvent } from 'react';
import { UploadCloud, Loader2, ShieldCheck } from 'lucide-react';
import { uploadDraftImage } from '@/services/storageService';
import { useToast } from '@/context/ToastContext';

interface ImageUploaderProps {
  folder: 'portraits' | 'gallery' | 'cases';
  label: string;
  onUploaded: (result: { storagePath: string; previewUrl: string }) => void;
  disabled?: boolean;
}

export function ImageUploader({ folder, label, onUploaded, disabled = false }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { notify } = useToast();

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setUploading(true);
    try {
      const result = await uploadDraftImage(file, folder);
      onUploaded({ storagePath: result.storagePath, previewUrl: result.previewUrl });
      notify({
        tone: 'success',
        title: 'Image uploaded to private draft storage',
        description: 'Save Draft and Publish when ready for visitors to see this image.',
      });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Image upload rejected',
        description: err instanceof Error ? err.message : 'Please select a valid JPG, PNG, or WebP image under 4 MB.',
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled || uploading}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-teal-400/80 bg-teal-50/50 px-4 py-3 text-xs font-semibold text-teal-800 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Validating &amp; optimizing…
          </>
        ) : (
          <>
            <UploadCloud className="h-4 w-4" />
            {label}
          </>
        )}
      </button>
      <p className="mt-1.5 flex items-center gap-1 text-[11px] text-navy-500">
        <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
        JPG, PNG, or WebP · Max 4 MB · Signature verified &amp; EXIF stripped.
      </p>
    </div>
  );
}
