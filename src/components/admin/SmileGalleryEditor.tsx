import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  UploadCloud,
  EyeOff,
  Save,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Images,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { ImageUploader } from './ImageUploader';
import { BeforeAfterSlider } from '@/components/public/BeforeAfterSlider';
import { useToast } from '@/context/ToastContext';
import { safeImageUrl } from '@/lib/sanitize';
import {
  createSmileCaseDraft,
  deleteSmileCase,
  fetchAdminSmileCases,
  publishSmileCase,
  unpublishSmileCase,
  updateSmileCaseDraft,
} from '@/services/smileCaseService';
import type { SmileCaseCategory, SmileCaseItem } from '@/types/portfolio';

const CATEGORIES: SmileCaseCategory[] = [
  'Orthodontics',
  'Clear Aligners',
  'Smile Designing',
  'Teeth Whitening',
  'Cosmetic Dentistry',
  'Dental Implants',
  'Restorative',
  'Other',
];

function emptyDraftCase(): Omit<SmileCaseItem, 'id'> {
  return {
    title: '',
    treatment_type: '',
    category: 'Orthodontics',
    duration: '',
    description: '',
    case_details: '',
    before_image_url: '',
    before_storage_path: '',
    before_is_draft: false,
    after_image_url: '',
    after_storage_path: '',
    after_is_draft: false,
    additional_images: [],
    status: 'draft',
    consent_confirmed: false,
    sort_order: 1,
  };
}

export function SmileGalleryEditor() {
  const { notify } = useToast();
  const [cases, setCases] = useState<SmileCaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SmileCaseItem | Omit<SmileCaseItem, 'id'> | null>(null);
  const [previewing, setPreviewing] = useState<SmileCaseItem | Omit<SmileCaseItem, 'id'> | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const items = await fetchAdminSmileCases();
      setCases(items);
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Could not load Smile Gallery cases',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleSaveCaseDraft() {
    if (!editing) return;
    if (!editing.title.trim()) {
      notify({ tone: 'error', title: 'Please enter a treatment title.' });
      return;
    }

    setBusyId('saving');
    try {
      if ('id' in editing && editing.id) {
        await updateSmileCaseDraft(editing);
      } else {
        await createSmileCaseDraft(editing);
      }
      setEditing(null);
      await load();
      notify({
        tone: 'success',
        title: 'Case saved as draft',
        description: 'Preview the slider, confirm patient consent, and click Publish Case when ready.',
      });
    } catch (err) {
      notify({ tone: 'error', title: 'Save failed', description: err instanceof Error ? err.message : undefined });
    } finally {
      setBusyId(null);
    }
  }

  async function handlePublish(item: SmileCaseItem) {
    if (!item.consent_confirmed) {
      notify({
        tone: 'error',
        title: 'Patient consent required',
        description: 'Edit the case and check the documented patient consent confirmation before publishing.',
      });
      return;
    }
    setBusyId(item.id);
    try {
      await publishSmileCase(item);
      await load();
      notify({
        tone: 'success',
        title: 'Case published to Smile Gallery',
        description: 'Visitors now see this case on your static public URL.',
      });
    } catch (err) {
      notify({ tone: 'error', title: 'Publish failed', description: err instanceof Error ? err.message : undefined });
    } finally {
      setBusyId(null);
    }
  }

  async function handleUnpublish(id: string) {
    setBusyId(id);
    try {
      await unpublishSmileCase(id);
      await load();
      notify({ tone: 'info', title: 'Case moved back to private draft' });
    } catch (err) {
      notify({ tone: 'error', title: 'Failed to unpublish', description: err instanceof Error ? err.message : undefined });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await deleteSmileCase(id);
      setCases((prev) => prev.filter((c) => c.id !== id));
      notify({ tone: 'info', title: 'Case deleted' });
    } catch (err) {
      notify({ tone: 'error', title: 'Delete failed', description: err instanceof Error ? err.message : undefined });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <div>
          <h3 className="font-display text-xl font-medium text-navy-950">
            Smile Gallery — Before &amp; After Cases
          </h3>
          <p className="mt-1 text-xs text-navy-500">
            Each case can be saved as a draft, previewed, and published <strong>individually</strong>.
            Only published, consented cases appear on the public website.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setEditing(emptyDraftCase())}>
          <Plus className="h-4 w-4" />
          Add New Case
        </Button>
      </div>

      {/* Patient Privacy Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
        <p>
          <strong>Patient Privacy &amp; Consent Policy:</strong> Only upload photographs with
          documented patient consent. Never include patient names, phone numbers, dates of birth, or
          identifying medical record IDs in photos, titles, or descriptions.
        </p>
      </div>

      {loading ? (
        <p className="rounded-3xl bg-white p-8 text-center text-sm text-navy-500">
          Loading cases…
        </p>
      ) : cases.length === 0 ? (
        <div className="rounded-3xl border border-navy-100 bg-white p-12 text-center shadow-soft">
          <Images className="mx-auto h-10 w-10 text-navy-300" />
          <p className="mt-3 font-display text-lg font-medium text-navy-900">No cases added yet</p>
          <p className="mt-1 text-xs text-navy-500">Click “Add New Case” to create your first before/after comparison.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {cases.map((item) => {
            const isPub = item.status === 'published' && item.consent_confirmed;
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-navy-100 bg-white p-5 shadow-soft"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isPub
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isPub ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Published
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3" /> Private Draft
                        </>
                      )}
                    </span>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-semibold text-navy-700">
                      {item.category}
                    </span>
                  </div>
                  {item.duration && <span className="text-xs font-medium text-navy-500">{item.duration}</span>}
                </div>

                {item.before_image_url && item.after_image_url ? (
                  <BeforeAfterSlider
                    beforeUrl={item.before_image_url}
                    afterUrl={item.after_image_url}
                    title={item.title}
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-surface text-xs text-navy-500">
                    Upload both Before and After photos to preview slider
                  </div>
                )}

                <h4 className="mt-4 font-display text-lg font-medium text-navy-950">{item.title}</h4>
                <p className="text-xs font-semibold text-teal-700">{item.treatment_type}</p>
                {item.description && (
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-navy-600">{item.description}</p>
                )}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-navy-100 pt-4">
                  <Button variant="outline" size="sm" onClick={() => setEditing(structuredClone(item))}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setPreviewing(item)}>
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </Button>
                  {isPub ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => void handleUnpublish(item.id)}
                    >
                      <EyeOff className="h-3.5 w-3.5" /> Move to Draft
                    </Button>
                  ) : (
                    <Button
                      variant="teal"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => void handlePublish(item)}
                    >
                      <UploadCloud className="h-3.5 w-3.5" /> Publish Case
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    disabled={busyId === item.id}
                    onClick={() => void handleDelete(item.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Case Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing && 'id' in editing ? 'Edit Smile Gallery Case' : 'Add New Smile Gallery Case'}
        maxWidth="max-w-3xl"
      >
        {editing && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Case / Treatment Title"
                required
                placeholder="e.g. Crowding Correction — Adult Case"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
              <Input
                label="Treatment Type"
                placeholder="e.g. Clear Aligner Therapy"
                value={editing.treatment_type}
                onChange={(e) => setEditing({ ...editing, treatment_type: e.target.value })}
              />
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-700">
                  Category
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as SmileCaseCategory })
                  }
                  className="w-full rounded-xl border border-navy-200/80 bg-white px-3.5 py-2.5 text-sm text-navy-900"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Treatment Duration"
                placeholder="e.g. 12 months"
                value={editing.duration}
                onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
              />
            </div>

            <Textarea
              label="Short Description"
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              placeholder="Brief overview (no patient names, phone numbers, or record IDs)."
            />

            <Textarea
              label="Case Details / Clinical Notes"
              rows={3}
              value={editing.case_details}
              onChange={(e) => setEditing({ ...editing, case_details: e.target.value })}
            />

            {/* Before & After Uploads */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-navy-100 bg-surface p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-navy-700">
                  Before-Treatment Photo *
                </p>
                {editing.before_image_url && (
                  <img
                    src={safeImageUrl(editing.before_image_url)}
                    alt="Before preview"
                    className="mb-3 aspect-[4/3] w-full rounded-xl object-cover"
                  />
                )}
                <ImageUploader
                  folder="cases"
                  label={editing.before_image_url ? 'Replace Before Photo' : 'Upload Before Photo'}
                  onUploaded={({ storagePath, previewUrl }) =>
                    setEditing({
                      ...editing,
                      before_image_url: previewUrl,
                      before_storage_path: storagePath,
                      before_is_draft: true,
                    })
                  }
                />
              </div>

              <div className="rounded-2xl border border-navy-100 bg-surface p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-teal-800">
                  After-Treatment Photo *
                </p>
                {editing.after_image_url && (
                  <img
                    src={safeImageUrl(editing.after_image_url)}
                    alt="After preview"
                    className="mb-3 aspect-[4/3] w-full rounded-xl object-cover"
                  />
                )}
                <ImageUploader
                  folder="cases"
                  label={editing.after_image_url ? 'Replace After Photo' : 'Upload After Photo'}
                  onUploaded={({ storagePath, previewUrl }) =>
                    setEditing({
                      ...editing,
                      after_image_url: previewUrl,
                      after_storage_path: storagePath,
                      after_is_draft: true,
                    })
                  }
                />
              </div>
            </div>

            {/* Additional Case Photos */}
            <div className="rounded-2xl border border-navy-100 bg-surface p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-navy-700">
                Additional Case Photographs (Optional)
              </p>
              {editing.additional_images?.length > 0 && (
                <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {editing.additional_images.map((extra) => (
                    <div key={extra.id} className="relative overflow-hidden rounded-xl border border-navy-100 bg-white p-2">
                      <img src={safeImageUrl(extra.url)} alt={extra.caption} className="aspect-[4/3] w-full rounded-lg object-cover" />
                      <input
                        type="text"
                        placeholder="Caption"
                        value={extra.caption}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            additional_images: editing.additional_images.map((p) =>
                              p.id === extra.id ? { ...p, caption: e.target.value } : p
                            ),
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-navy-100 px-2 py-1 text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            additional_images: editing.additional_images.filter((p) => p.id !== extra.id),
                          })
                        }
                        aria-label="Remove additional photo"
                        className="absolute right-3 top-3 rounded-full bg-rose-600 p-1 text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <ImageUploader
                folder="cases"
                label="Add Another Photo to This Case"
                onUploaded={({ storagePath, previewUrl }) =>
                  setEditing({
                    ...editing,
                    additional_images: [
                      ...(editing.additional_images ?? []),
                      {
                        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        url: previewUrl,
                        storage_path: storagePath,
                        is_draft: true,
                        caption: '',
                      },
                    ],
                  })
                }
              />
            </div>

            {/* Required Consent Confirmation */}
            <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-950">
              <input
                type="checkbox"
                checked={editing.consent_confirmed}
                onChange={(e) => setEditing({ ...editing, consent_confirmed: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded text-teal-600"
              />
              <span>
                <strong>Documented Consent Confirmed:</strong> Written patient consent is on file
                for all photographs above, and no patient name, phone number, or identifying medical
                record appears in the images or text.
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => void handleSaveCaseDraft()} disabled={busyId === 'saving'}>
                <Save className="h-4 w-4" />
                {busyId === 'saving' ? 'Saving…' : 'Save as Draft'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Case Slider Preview Modal */}
      <Modal
        open={Boolean(previewing)}
        onClose={() => setPreviewing(null)}
        title={`Case Preview — ${previewing?.title ?? ''}`}
        maxWidth="max-w-3xl"
      >
        {previewing && previewing.before_image_url && previewing.after_image_url ? (
          <div className="space-y-4">
            <BeforeAfterSlider
              beforeUrl={previewing.before_image_url}
              afterUrl={previewing.after_image_url}
              title={previewing.title}
              aspectClass="aspect-[16/10]"
            />
            <p className="text-sm text-navy-700">{previewing.description}</p>
            {previewing.case_details && (
              <p className="rounded-2xl bg-surface p-4 text-xs text-navy-600">{previewing.case_details}</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-navy-500">Upload both Before and After photos to preview the comparison slider.</p>
        )}
      </Modal>
    </div>
  );
}
