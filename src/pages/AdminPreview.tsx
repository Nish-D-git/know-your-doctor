import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, Globe } from 'lucide-react';
import { PortfolioView } from '@/components/public/PortfolioView';
import { loadAdminWorkspace, type AdminWorkspaceState } from '@/services/adminService';
import { fetchAdminSmileCases } from '@/services/smileCaseService';
import { PORTAL_ROUTES } from '@/lib/adminRoute';
import type { SmileCaseItem } from '@/types/portfolio';

export function AdminPreview() {
  const [workspace, setWorkspace] = useState<AdminWorkspaceState | null>(null);
  const [smileCases, setSmileCases] = useState<SmileCaseItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([loadAdminWorkspace(), fetchAdminSmileCases()])
      .then(([state, cases]) => {
        setWorkspace(state);
        setSmileCases(cases);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load draft preview.'));
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface p-6 text-center">
        <p className="text-sm font-semibold text-rose-700">{error}</p>
        <Link to={PORTAL_ROUTES.dashboard} className="mt-4 text-xs font-semibold text-teal-700 underline">
          Return to Admin Dashboard
        </Link>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <p className="text-sm font-medium text-navy-500">Loading private draft preview…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-50 flex h-11 items-center justify-between gap-4 bg-amber-500 px-4 text-xs font-semibold text-navy-950 shadow sm:px-6">
        <div className="flex items-center gap-2 truncate">
          <Eye className="h-4 w-4 shrink-0" />
          <span className="truncate">
            Private Draft Preview — Changes are NOT visible to public visitors until published.
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={import.meta.env.BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 rounded-lg bg-navy-950/10 px-2.5 py-1 hover:bg-navy-950/20 sm:inline-flex"
          >
            <Globe className="h-3.5 w-3.5" /> Live Site
          </a>
          <Link
            to={PORTAL_ROUTES.dashboard}
            className="inline-flex items-center gap-1 rounded-lg bg-navy-950 px-3 py-1 text-white hover:bg-navy-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
        </div>
      </div>

      <PortfolioView
        snapshot={workspace.draft}
        smileCases={smileCases}
        isPreview
        portraitOverrideUrl={workspace.signedPreviewUrls.portrait}
        galleryOverrideUrls={workspace.signedPreviewUrls.gallery}
      />
    </div>
  );
}
