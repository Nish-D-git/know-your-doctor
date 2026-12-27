import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle,
  GraduationCap,
  Briefcase,
  Sparkles,
  Award,
  Building2,
  Images,
  Share2,
  Inbox,
  QrCode,
  Settings,
  Save,
  Eye,
  UploadCloud,
  RotateCcw,
  ExternalLink,
  LogOut,
  CheckCircle2,
  Clock,
  AlertCircle,
  Menu,
  X,
  FileBadge2,
  SplitSquareHorizontal,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/ui/Modal';
import { DoctorProfileEditor, ClinicDetailsEditor } from '@/components/admin/ProfileEditors';
import {
  AchievementsEditor,
  EducationEditor,
  ExperienceEditor,
  GalleryEditor,
  SocialLinksEditor,
  SpecializationsEditor,
} from '@/components/admin/CollectionEditors';
import { EnquiriesPanel, AdminSettingsPanel } from '@/components/admin/EnquiriesAndSettings';
import { QrCodeManager } from '@/components/admin/QrCodeManager';
import { OrthodontistCvEditor } from '@/components/admin/OrthodontistCvEditor';
import { SmileGalleryEditor } from '@/components/admin/SmileGalleryEditor';
import { SiteSettingsEditor } from '@/components/admin/SiteSettingsEditor';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PORTAL_ROUTES } from '@/lib/adminRoute';
import { formatReadableDate } from '@/lib/sanitize';
import { clinicDetailsSchema, doctorProfileSchema } from '@/lib/validation';
import {
  discardDraft,
  loadAdminWorkspace,
  publishDraft,
  saveDraft,
  type AdminWorkspaceState,
} from '@/services/adminService';
import type { PortfolioSnapshot } from '@/types/portfolio';

type SectionId =
  | 'overview'
  | 'profile'
  | 'cv'
  | 'smile-gallery'
  | 'education'
  | 'experience'
  | 'treatments'
  | 'achievements'
  | 'clinic'
  | 'gallery'
  | 'social'
  | 'enquiries'
  | 'qr'
  | 'site-text'
  | 'settings';

const NAV_GROUPS: { id: SectionId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Doctor Profile', icon: UserCircle },
  { id: 'site-text', label: 'Site Text & Sections', icon: SlidersHorizontal },
  { id: 'cv', label: 'Orthodontist CV', icon: FileBadge2 },
  { id: 'smile-gallery', label: 'Smile Gallery', icon: SplitSquareHorizontal },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'treatments', label: 'Treatments', icon: Sparkles },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'clinic', label: 'Clinic Details', icon: Building2 },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'social', label: 'Social Links', icon: Share2 },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'qr', label: 'QR Code & Print', icon: QrCode },
  { id: 'settings', label: 'Admin Settings', icon: Settings },
];

export function AdminDashboard() {
  const { admin, signOut } = useAuth();
  const { notify } = useToast();

  const [section, setSection] = useState<SectionId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [workspace, setWorkspace] = useState<AdminWorkspaceState | null>(null);
  const [draft, setDraft] = useState<PortfolioSnapshot | null>(null);
  const [portraitPreviewUrl, setPortraitPreviewUrl] = useState<string | undefined>();
  const [galleryPreviewUrls, setGalleryPreviewUrls] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [unsavedLocal, setUnsavedLocal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [publishNote, setPublishNote] = useState('');
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const state = await loadAdminWorkspace();
      setWorkspace(state);
      setDraft(state.draft);
      setPortraitPreviewUrl(state.signedPreviewUrls.portrait);
      setGalleryPreviewUrls(state.signedPreviewUrls.gallery);
      setUnsavedLocal(false);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function patchDraft(updater: (prev: PortfolioSnapshot) => PortfolioSnapshot) {
    setDraft((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setUnsavedLocal(true);
  }

  async function handleSaveDraft() {
    if (!workspace || !draft) return;

    const docCheck = doctorProfileSchema.safeParse(draft.doctor);
    if (!docCheck.success) {
      notify({
        tone: 'error',
        title: 'Check Doctor Profile fields',
        description: docCheck.error.issues[0]?.message,
      });
      setSection('profile');
      return;
    }

    const clinicCheck = clinicDetailsSchema.safeParse(draft.clinic);
    if (!clinicCheck.success) {
      notify({
        tone: 'error',
        title: 'Check Clinic Details fields',
        description: clinicCheck.error.issues[0]?.message,
      });
      setSection('clinic');
      return;
    }

    setSaving(true);
    try {
      await saveDraft(workspace.profileId, draft, 'Manual draft save');
      setUnsavedLocal(false);
      await refresh();
      notify({
        tone: 'success',
        title: 'Draft saved privately',
        description: 'Preview your changes before clicking Publish.',
      });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Failed to save draft',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    if (!workspace || !draft) return;

    setPublishing(true);
    try {
      const published = await publishDraft(
        workspace.profileId,
        draft,
        publishNote.trim() || 'Published profile update'
      );
      setPublishDialogOpen(false);
      setPublishNote('');
      await refresh();
      notify({
        tone: 'success',
        title: `Version ${published.version_number} is now live`,
        description: 'Your public website has been atomically updated.',
      });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Publish failed — previous live site untouched',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setPublishing(false);
    }
  }

  async function handleDiscard() {
    setDiscarding(true);
    try {
      await discardDraft();
      setDiscardDialogOpen(false);
      await refresh();
      notify({
        tone: 'info',
        title: 'Draft discarded',
        description: 'Working copy restored from the currently published version.',
      });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Could not discard draft',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDiscarding(false);
    }
  }

  if (loading && !draft) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-navy-200 border-t-teal-600" />
          <p className="mt-3 text-xs font-semibold text-navy-500">Loading Admin Workspace…</p>
        </div>
      </div>
    );
  }

  if (loadError || !workspace || !draft) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="max-w-lg rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-soft">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 font-display text-2xl font-medium text-navy-950">Workspace Error</h1>
          <p className="mt-2 text-sm text-navy-600">{loadError}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="primary" size="sm" onClick={() => void refresh()}>
              Retry
            </Button>
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const hasChanges = unsavedLocal || workspace.metadata.hasUnpublishedChanges;

  return (
    <div className="flex min-h-[100dvh] bg-surface">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy-950 text-navy-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-300">
              Know Your Doctor
            </p>
            <p className="mt-0.5 font-display text-lg font-medium text-white">Admin Studio</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-navy-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
          {NAV_GROUPS.map(({ id, label, icon: Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSection(id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-navy-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs font-semibold text-white">{admin?.display_name}</p>
          <p className="truncate text-[11px] text-navy-400">{admin?.email}</p>
          <div className="mt-3 flex items-center gap-2">
            <a
              href={import.meta.env.BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-navy-100 hover:bg-white/10"
            >
              Live <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex items-center justify-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-navy-100 hover:bg-rose-500/20 hover:text-rose-200"
            >
              <LogOut className="h-3 w-3" /> Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Draft/Publish Action Bar */}
        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-navy-200 text-navy-800 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-medium text-navy-950 sm:text-xl">
                {NAV_GROUPS.find((g) => g.id === section)?.label}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {hasChanges ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                    <Clock className="h-3 w-3" />
                    {unsavedLocal ? 'Unsaved local edits' : 'Unpublished draft ready'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Synced with Live v{workspace.metadata.publishedVersion ?? 1}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasChanges && workspace.metadata.isPublished && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDiscardDialogOpen(true)}
                disabled={saving || publishing}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Discard Draft</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleSaveDraft()}
              disabled={saving || publishing}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving…' : 'Save Draft'}
            </Button>

            <Link
              to={PORTAL_ROUTES.preview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-800 hover:bg-navy-50"
            >
              <Eye className="h-3.5 w-3.5 text-teal-600" />
              <span className="hidden sm:inline">Preview</span>
            </Link>

            <Button
              variant="teal"
              size="sm"
              onClick={() => setPublishDialogOpen(true)}
              disabled={saving || publishing || unsavedLocal}
              title={unsavedLocal ? 'Save your draft before publishing' : 'Publish draft atomically'}
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Publish
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
                    Website Status
                  </p>
                  <p className="mt-2 font-display text-2xl font-medium text-teal-700">
                    {workspace.metadata.isPublished ? 'Published' : 'Unpublished'}
                  </p>
                  <p className="mt-1 text-xs text-navy-500">
                    Version {workspace.metadata.publishedVersion ?? 0} live
                  </p>
                </div>

                <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
                    Draft Status
                  </p>
                  <p className={`mt-2 font-display text-2xl font-medium ${hasChanges ? 'text-amber-600' : 'text-navy-900'}`}>
                    {hasChanges ? 'Has Changes' : 'Clean'}
                  </p>
                  <p className="mt-1 text-xs text-navy-500">
                    {unsavedLocal ? 'Click Save Draft' : workspace.metadata.lastSavedNote || 'Up to date'}
                  </p>
                </div>

                <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
                    Last Published
                  </p>
                  <p className="mt-2 text-sm font-semibold text-navy-900">
                    {formatReadableDate(workspace.metadata.lastPublishedAt)}
                  </p>
                  <p className="mt-1 text-xs text-navy-500">Atomic database snapshot</p>
                </div>

                <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
                    Last Updated
                  </p>
                  <p className="mt-2 text-sm font-semibold text-navy-900">
                    {formatReadableDate(workspace.metadata.draftUpdatedAt)}
                  </p>
                  <p className="mt-1 text-xs text-navy-500">Working draft timestamp</p>
                </div>
              </div>

              <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft sm:p-8">
                <h2 className="font-display text-2xl font-medium text-navy-950">Quick Edit</h2>
                <p className="mt-1 text-sm text-navy-600">
                  All edits stay private in your Draft workspace until you preview and click Publish.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      ['profile', 'Doctor Profile', UserCircle],
                      ['site-text', 'Site Text & Sections', SlidersHorizontal],
                      ['cv', 'Orthodontist CV', FileBadge2],
                      ['smile-gallery', 'Smile Gallery', SplitSquareHorizontal],
                      ['clinic', 'Clinic Details', Building2],
                      ['treatments', 'Treatments', Sparkles],
                      ['gallery', 'Gallery Photos', Images],
                      ['qr', 'QR & Print Card', QrCode],
                    ] as const
                  ).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSection(id)}
                      className="flex flex-col items-start gap-3 rounded-2xl border border-navy-100 bg-surface p-4 text-left transition hover:border-teal-300 hover:bg-teal-50/40"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-teal-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-semibold text-navy-900">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'profile' && (
            <DoctorProfileEditor
              doctor={draft.doctor}
              clinicName={draft.clinic.clinic_name}
              portraitPreviewUrl={portraitPreviewUrl}
              onChange={(doctor) => patchDraft((prev) => ({ ...prev, doctor }))}
              onClinicNameChange={(clinic_name) =>
                patchDraft((prev) => ({ ...prev, clinic: { ...prev.clinic, clinic_name } }))
              }
              onPortraitUploaded={({ storagePath, previewUrl }) => {
                setPortraitPreviewUrl(previewUrl);
                patchDraft((prev) => ({
                  ...prev,
                  doctor: {
                    ...prev.doctor,
                    portrait_storage_path: storagePath,
                    portrait_url: previewUrl,
                    portrait_is_draft: true,
                  },
                }));
              }}
            />
          )}

          {section === 'site-text' && (
            <SiteSettingsEditor
              value={draft.siteSettings}
              onChange={(siteSettings) => patchDraft((prev) => ({ ...prev, siteSettings }))}
            />
          )}

          {section === 'cv' && (
            <OrthodontistCvEditor
              value={draft.orthodontistCv}
              onChange={(orthodontistCv) => patchDraft((prev) => ({ ...prev, orthodontistCv }))}
              onJumpToSection={(target) => setSection(target)}
            />
          )}

          {section === 'smile-gallery' && <SmileGalleryEditor />}

          {section === 'education' && (
            <EducationEditor
              items={draft.education}
              onChange={(education) => patchDraft((prev) => ({ ...prev, education }))}
            />
          )}

          {section === 'experience' && (
            <ExperienceEditor
              items={draft.experience}
              onChange={(experience) => patchDraft((prev) => ({ ...prev, experience }))}
            />
          )}

          {section === 'treatments' && (
            <SpecializationsEditor
              items={draft.specializations}
              onChange={(specializations) => patchDraft((prev) => ({ ...prev, specializations }))}
            />
          )}

          {section === 'achievements' && (
            <AchievementsEditor
              items={draft.achievements}
              onChange={(achievements) => patchDraft((prev) => ({ ...prev, achievements }))}
            />
          )}

          {section === 'clinic' && (
            <ClinicDetailsEditor
              clinic={draft.clinic}
              onChange={(clinic) => patchDraft((prev) => ({ ...prev, clinic }))}
            />
          )}

          {section === 'gallery' && (
            <GalleryEditor
              items={draft.gallery}
              previewUrls={galleryPreviewUrls}
              onChange={(gallery) => patchDraft((prev) => ({ ...prev, gallery }))}
              onAssetUploaded={(itemId, storagePath, previewUrl) => {
                void storagePath;
                setGalleryPreviewUrls((prev) => ({ ...prev, [itemId]: previewUrl }));
              }}
            />
          )}

          {section === 'social' && (
            <SocialLinksEditor
              items={draft.socialLinks}
              onChange={(socialLinks) => patchDraft((prev) => ({ ...prev, socialLinks }))}
            />
          )}

          {section === 'enquiries' && <EnquiriesPanel />}

          {section === 'qr' && (
            <QrCodeManager
              doctorName={draft.doctor.full_name}
              clinicName={draft.clinic.clinic_name}
            />
          )}

          {section === 'settings' && <AdminSettingsPanel />}
        </main>
      </div>

      {/* Confirm Publish Dialog */}
      <ConfirmDialog
        open={publishDialogOpen}
        title="Publish updates to public website?"
        description="This will promote any new draft photographs to public storage and atomically replace the live website snapshot. If anything fails, the previous published version stays live."
        confirmLabel="Publish Now"
        confirmVariant="teal"
        loading={publishing}
        onConfirm={() => void handlePublish()}
        onCancel={() => setPublishDialogOpen(false)}
      >
        <Input
          label="Publish Note (optional)"
          placeholder="e.g. Updated clinic hours and portrait"
          value={publishNote}
          onChange={(e) => setPublishNote(e.target.value)}
          maxLength={250}
        />
      </ConfirmDialog>

      {/* Confirm Discard Dialog */}
      <ConfirmDialog
        open={discardDialogOpen}
        title="Discard all unpublished draft changes?"
        description="This will revert your working draft back to the currently published version. Any unsaved or unpublished edits will be lost."
        confirmLabel="Discard Draft"
        confirmVariant="danger"
        loading={discarding}
        onConfirm={() => void handleDiscard()}
        onCancel={() => setDiscardDialogOpen(false)}
      />
    </div>
  );
}
