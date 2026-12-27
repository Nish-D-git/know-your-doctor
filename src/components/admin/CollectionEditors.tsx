import { Plus, Trash2, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { ImageUploader } from './ImageUploader';
import { safeImageUrl } from '@/lib/sanitize';
import type {
  AchievementCategory,
  AchievementItem,
  EducationItem,
  ExperienceItem,
  GalleryCategory,
  GalleryItem,
  SocialLinkItem,
  SpecializationItem,
} from '@/types/portfolio';

const uid = (prefix: string) =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function EducationEditor({
  items,
  onChange,
}: {
  items: EducationItem[];
  onChange: (next: EducationItem[]) => void;
}) {
  const add = () =>
    onChange([
      ...items,
      {
        id: uid('edu'),
        degree: '',
        institution: '',
        university: '',
        graduation_year: '',
        certifications: '',
        sort_order: items.length + 1,
      },
    ]);

  const update = (id: string, patch: Partial<EducationItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy-600">Add degrees, fellowships, and academic certifications.</p>
        <Button variant="secondary" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>
      {items.map((item, idx) => (
        <div key={item.id} className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
              Entry {idx + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x.id !== item.id))}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Degree" required value={item.degree} onChange={(e) => update(item.id, { degree: e.target.value })} />
            <Input label="Graduation Year" value={item.graduation_year} onChange={(e) => update(item.id, { graduation_year: e.target.value })} />
            <Input label="Institution / College" required value={item.institution} onChange={(e) => update(item.id, { institution: e.target.value })} />
            <Input label="University / Awarding Body" value={item.university} onChange={(e) => update(item.id, { university: e.target.value })} />
            <div className="sm:col-span-2">
              <Textarea label="Additional Certifications / Honors" rows={2} value={item.certifications} onChange={(e) => update(item.id, { certifications: e.target.value })} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ExperienceEditor({
  items,
  onChange,
}: {
  items: ExperienceItem[];
  onChange: (next: ExperienceItem[]) => void;
}) {
  const add = () =>
    onChange([
      ...items,
      {
        id: uid('exp'),
        organization: '',
        position: '',
        duration: '',
        location: '',
        responsibilities: [],
        is_current: false,
        sort_order: items.length + 1,
      },
    ]);

  const update = (id: string, patch: Partial<ExperienceItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy-600">Manage current and previous clinical positions.</p>
        <Button variant="secondary" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </div>
      {items.map((item, idx) => (
        <div key={item.id} className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
                Position {idx + 1}
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700">
                <input
                  type="checkbox"
                  checked={item.is_current}
                  onChange={(e) => update(item.id, { is_current: e.target.checked })}
                  className="h-3.5 w-3.5 rounded text-teal-600"
                />
                Current role
              </label>
            </div>
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x.id !== item.id))}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Clinic / Hospital Name" required value={item.organization} onChange={(e) => update(item.id, { organization: e.target.value })} />
            <Input label="Position / Title" required value={item.position} onChange={(e) => update(item.id, { position: e.target.value })} />
            <Input label="Duration" placeholder="e.g. 2019 – Present" value={item.duration} onChange={(e) => update(item.id, { duration: e.target.value })} />
            <Input label="Location" value={item.location} onChange={(e) => update(item.id, { location: e.target.value })} />
            <div className="sm:col-span-2">
              <Textarea
                label="Responsibilities (one per line)"
                rows={3}
                value={item.responsibilities.join('\n')}
                onChange={(e) =>
                  update(item.id, {
                    responsibilities: e.target.value
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const TREATMENT_ICONS = [
  'Stethoscope',
  'ShieldCheck',
  'Layers',
  'Sparkles',
  'Sun',
  'AlignCenter',
  'Smile',
  'HeartPulse',
  'Activity',
  'Award',
];

export function SpecializationsEditor({
  items,
  onChange,
}: {
  items: SpecializationItem[];
  onChange: (next: SpecializationItem[]) => void;
}) {
  const add = () =>
    onChange([
      ...items,
      {
        id: uid('spec'),
        title: '',
        category: 'Dental Care',
        description: '',
        icon_name: 'Sparkles',
        sort_order: items.length + 1,
      },
    ]);

  const update = (id: string, patch: Partial<SpecializationItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy-600">Add, edit, or remove treatment cards shown on the portfolio.</p>
        <Button variant="secondary" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add Treatment
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-3xl border border-navy-100 bg-white p-5 shadow-soft">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => onChange(items.filter((x) => x.id !== item.id))}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
            <div className="space-y-3">
              <Input label="Treatment Title" required value={item.title} onChange={(e) => update(item.id, { title: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Category" value={item.category} onChange={(e) => update(item.id, { category: e.target.value })} />
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-700">Icon</label>
                  <select
                    value={item.icon_name}
                    onChange={(e) => update(item.id, { icon_name: e.target.value })}
                    className="w-full rounded-xl border border-navy-200/80 bg-white px-3 py-2.5 text-sm text-navy-900"
                  >
                    {TREATMENT_ICONS.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <Textarea label="Description" rows={3} value={item.description} onChange={(e) => update(item.id, { description: e.target.value })} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Award',
  'Certification',
  'Conference',
  'Workshop',
  'Publication',
  'Membership',
  'Other',
];

export function AchievementsEditor({
  items,
  onChange,
}: {
  items: AchievementItem[];
  onChange: (next: AchievementItem[]) => void;
}) {
  const add = () =>
    onChange([
      ...items,
      {
        id: uid('ach'),
        title: '',
        category: 'Award',
        issuer: '',
        year: '',
        description: '',
        sort_order: items.length + 1,
      },
    ]);

  const update = (id: string, patch: Partial<AchievementItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy-600">Awards, certifications, conferences, workshops, publications, and memberships.</p>
        <Button variant="secondary" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add Achievement
        </Button>
      </div>
      {items.map((item) => (
        <div key={item.id} className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x.id !== item.id))}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Title" required value={item.title} onChange={(e) => update(item.id, { title: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-700">Category</label>
                <select
                  value={item.category}
                  onChange={(e) => update(item.id, { category: e.target.value as AchievementCategory })}
                  className="w-full rounded-xl border border-navy-200/80 bg-white px-3 py-2.5 text-sm text-navy-900"
                >
                  {ACHIEVEMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <Input label="Year" value={item.year} onChange={(e) => update(item.id, { year: e.target.value })} />
            </div>
            <Input label="Issuing Body / Journal / Organization" value={item.issuer} onChange={(e) => update(item.id, { issuer: e.target.value })} />
            <Textarea label="Description" rows={2} value={item.description} onChange={(e) => update(item.id, { description: e.target.value })} />
          </div>
        </div>
      ))}
    </div>
  );
}

const GALLERY_CATEGORIES: GalleryCategory[] = ['Clinic', 'Doctor', 'Equipment', 'Facilities', 'Other'];

export function GalleryEditor({
  items,
  previewUrls,
  onChange,
  onAssetUploaded,
}: {
  items: GalleryItem[];
  previewUrls: Record<string, string>;
  onChange: (next: GalleryItem[]) => void;
  onAssetUploaded: (itemId: string, storagePath: string, previewUrl: string) => void;
}) {
  const addUploaded = (payload: { storagePath: string; previewUrl: string }) => {
    const id = uid('gal');
    onAssetUploaded(id, payload.storagePath, payload.previewUrl);
    onChange([
      ...items,
      {
        id,
        title: 'New Clinic Photograph',
        category: 'Clinic',
        caption: '',
        image_url: payload.previewUrl,
        storage_path: payload.storagePath,
        is_draft_asset: true,
        consent_confirmed: true,
        sort_order: items.length + 1,
      },
    ]);
  };

  const update = (id: string, patch: Partial<GalleryItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h3 className="font-display text-lg font-medium text-navy-950">Upload New Gallery Photo</h3>
        <p className="mb-4 mt-1 text-xs text-navy-500">
          Uploaded photos are stored in the private draft bucket until you click Publish. Do not
          upload patient photographs without explicit written consent.
        </p>
        <ImageUploader folder="gallery" label="Select & Upload Photograph" onUploaded={addUploaded} />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-soft">
            <div className="relative aspect-[4/3] bg-surface-muted">
              <img
                src={safeImageUrl(previewUrls[item.id] || item.image_url)}
                alt={item.title}
                className="h-full w-full object-cover"
              />
              {item.is_draft_asset && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                  <EyeOff className="h-3 w-3" /> Private Draft
                </span>
              )}
              <button
                type="button"
                onClick={() => onChange(items.filter((x) => x.id !== item.id))}
                aria-label={`Remove ${item.title}`}
                className="absolute right-3 top-3 rounded-full bg-rose-600 p-2 text-white shadow hover:bg-rose-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-5">
              <Input label="Title" value={item.title} onChange={(e) => update(item.id, { title: e.target.value })} />
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-700">Category</label>
                <select
                  value={item.category}
                  onChange={(e) => update(item.id, { category: e.target.value as GalleryCategory })}
                  className="w-full rounded-xl border border-navy-200/80 bg-white px-3 py-2 text-sm"
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <Textarea label="Caption" rows={2} value={item.caption} onChange={(e) => update(item.id, { caption: e.target.value })} />
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-navy-700">
                <input
                  type="checkbox"
                  checked={item.consent_confirmed}
                  onChange={(e) => update(item.id, { consent_confirmed: e.target.checked })}
                  className="h-3.5 w-3.5 rounded text-teal-600"
                />
                Confirmed non-patient image or documented consent obtained
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SocialLinksEditor({
  items,
  onChange,
}: {
  items: SocialLinkItem[];
  onChange: (next: SocialLinkItem[]) => void;
}) {
  const add = () =>
    onChange([
      ...items,
      { id: uid('soc'), platform: 'LinkedIn', label: '', url: 'https://', sort_order: items.length + 1 },
    ]);

  const update = (id: string, patch: Partial<SocialLinkItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy-600">Social profiles displayed in the footer.</p>
        <Button variant="secondary" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add Social Link
        </Button>
      </div>
      {items.map((item) => (
        <div key={item.id} className="grid grid-cols-1 items-end gap-4 rounded-3xl border border-navy-100 bg-white p-5 shadow-soft sm:grid-cols-12">
          <div className="sm:col-span-3">
            <Input label="Platform" value={item.platform} onChange={(e) => update(item.id, { platform: e.target.value })} />
          </div>
          <div className="sm:col-span-3">
            <Input label="Short Label" value={item.label} onChange={(e) => update(item.id, { label: e.target.value })} />
          </div>
          <div className="sm:col-span-5">
            <Input label="URL" type="url" value={item.url} onChange={(e) => update(item.id, { url: e.target.value })} />
          </div>
          <div className="flex justify-end pb-1 sm:col-span-1">
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x.id !== item.id))}
              aria-label="Remove link"
              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
