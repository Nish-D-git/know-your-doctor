import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { PortfolioView } from '@/components/public/PortfolioView';
import { usePublishedProfile } from '@/hooks/usePublishedProfile';
import { fetchPublishedSmileCases } from '@/services/smileCaseService';
import type { SmileCaseItem } from '@/types/portfolio';

export function PublicPortfolio() {
  const { profile, error, loading, reload } = usePublishedProfile();
  const [smileCases, setSmileCases] = useState<SmileCaseItem[]>([]);

  useEffect(() => {
    void fetchPublishedSmileCases().then(setSmileCases);
  }, []);

  useEffect(() => {
    if (profile.doctor.meta_title) {
      document.title = profile.doctor.meta_title;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && profile.doctor.meta_description) {
      metaDesc.setAttribute('content', profile.doctor.meta_description);
    }
  }, [profile.doctor.meta_title, profile.doctor.meta_description]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8">
          <div className="h-12 w-64 animate-pulse rounded-2xl bg-navy-100/70" />
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="h-7 w-44 animate-pulse rounded-full bg-teal-100/70" />
              <div className="h-20 w-4/5 animate-pulse rounded-3xl bg-navy-100/80" />
              <div className="h-24 w-full animate-pulse rounded-2xl bg-navy-100/60" />
              <div className="flex gap-3 pt-2">
                <div className="h-12 w-44 animate-pulse rounded-full bg-navy-200/70" />
                <div className="h-12 w-40 animate-pulse rounded-full bg-navy-100/80" />
              </div>
            </div>
            <div className="aspect-[3/4] animate-pulse rounded-[2rem] bg-navy-100/70 lg:col-span-5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-center gap-3 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 ring-1 ring-amber-200"
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => void reload()}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      )}
      <PortfolioView snapshot={profile} smileCases={smileCases} />
    </>
  );
}
