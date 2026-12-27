import { ArrowRight, FileBadge2, Images } from 'lucide-react';

import type { SiteSettings } from '@/types/portfolio';

export function QuickAccessCards({
  cvHeading = 'Know Your Orthodontist',
  smileCaseCount,
  settings,
}: {
  cvHeading?: string;
  smileCaseCount: number;
  settings: SiteSettings;
}) {
  return (
    <section className="no-print bg-surface pb-16 pt-2 sm:pb-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <a
            href="#orthodontist"
            className="group flex items-start justify-between gap-5 rounded-[2rem] border border-navy-100 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-elevated sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-teal-300 transition group-hover:bg-teal-600 group-hover:text-white">
                <FileBadge2 className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-700">
                  {settings.quickCvEyebrow || 'Curriculum Vitae'}
                </p>
                <h2 className="mt-1 font-display text-xl font-medium text-navy-950 sm:text-2xl">
                  {cvHeading}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-navy-600 sm:text-sm">
                  {settings.quickCvDescription}
                </p>
              </div>
            </div>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-navy-700 transition group-hover:bg-navy-900 group-hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </span>
          </a>

          <a
            href="#smile-gallery"
            className="group flex items-start justify-between gap-5 rounded-[2rem] border border-navy-100 bg-navy-950 p-6 text-white shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-elevated sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30 transition group-hover:bg-teal-500 group-hover:text-white">
                <Images className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-300">
                  {settings.quickSmileEyebrow || 'Before & After'}
                </p>
                <h2 className="mt-1 font-display text-xl font-medium text-white sm:text-2xl">
                  {settings.quickSmileTitle || 'Smile Gallery'}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-navy-200 sm:text-sm">
                  {settings.quickSmileDescription ||
                    `Explore ${smileCaseCount} published ${smileCaseCount === 1 ? 'case' : 'cases'} with interactive before-and-after sliders.`}
                </p>
              </div>
            </div>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-teal-200 transition group-hover:bg-teal-500 group-hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
