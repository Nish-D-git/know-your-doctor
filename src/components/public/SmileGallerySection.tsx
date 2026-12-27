import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Expand, ShieldCheck, X, Sparkles } from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { safeImageUrl } from '@/lib/sanitize';
import type { SiteSettings, SmileCaseItem } from '@/types/portfolio';

export function SmileGallerySection({
  cases,
  isPreview = false,
  settings,
}: {
  cases: SmileCaseItem[];
  isPreview?: boolean;
  settings?: SiteSettings;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeCase, setActiveCase] = useState<SmileCaseItem | null>(null);
  const [selectedExtraUrl, setSelectedExtraUrl] = useState<string | null>(null);

  // Strict privacy guard on client as well as server
  const visibleCases = useMemo(
    () =>
      isPreview
        ? cases
        : cases.filter((c) => c.status === 'published' && c.consent_confirmed === true),
    [cases, isPreview]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(visibleCases.map((c) => c.category)));
    return ['All', ...unique];
  }, [visibleCases]);

  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? visibleCases
        : visibleCases.filter((c) => c.category === selectedCategory),
    [visibleCases, selectedCategory]
  );

  if (visibleCases.length === 0) return null;

  return (
    <section id="smile-gallery" className="scroll-mt-24 bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              {settings?.smileGalleryEyebrow || 'Clinical Cases'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
              {settings?.smileGalleryHeading || 'Smile Gallery'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-600">
              {settings?.smileGallerySubtitle ||
                'Move the slider across any case to compare pre-treatment and post-treatment photographs.'}
            </p>
          </div>
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-teal-200 bg-teal-50/70 px-4 py-1.5 text-xs font-medium text-teal-900">
            <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" />
            {settings?.smileGalleryPrivacyNote ||
              'Documented consent required · No patient-identifying info displayed'}
          </p>
        </div>

        {/* Category Filters */}
        {categories.length > 2 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'border border-navy-200/80 bg-white text-navy-700 hover:border-teal-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Cases Grid */}
        <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-2">
          {filtered.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="flex flex-col overflow-hidden rounded-[2rem] border border-navy-100 bg-white p-5 shadow-soft transition hover:shadow-elevated sm:p-6"
            >
              <BeforeAfterSlider
                beforeUrl={item.before_image_url}
                afterUrl={item.after_image_url}
                title={item.title}
              />

              <div className="mt-5 flex flex-1 flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-teal-800">
                    <Sparkles className="h-3 w-3" />
                    {item.category}
                  </span>
                  {item.duration && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-500">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      {item.duration}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-display text-xl font-medium text-navy-950 sm:text-2xl">
                  {item.title}
                </h3>
                {item.treatment_type && (
                  <p className="mt-1 text-xs font-semibold text-teal-700">{item.treatment_type}</p>
                )}
                {item.description && (
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-navy-600">
                    {item.description}
                  </p>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-navy-100 pt-4">
                  <span className="text-[11px] font-medium text-navy-400">
                    {item.additional_images?.length > 0
                      ? `+${item.additional_images.length} additional photo${item.additional_images.length > 1 ? 's' : ''}`
                      : 'Interactive Before & After'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCase(item);
                      setSelectedExtraUrl(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
                  >
                    <Expand className="h-3.5 w-3.5 text-teal-300" />
                    View Case Details
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Full Case Detail Modal with Comparison Slider + Extra Photos */}
      {activeCase && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeCase.title}
          onClick={() => setActiveCase(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] bg-white p-5 shadow-elevated sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">
                  {activeCase.category}
                  {activeCase.duration ? ` · ${activeCase.duration}` : ''}
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-navy-950">
                  {activeCase.title}
                </h3>
                {activeCase.treatment_type && (
                  <p className="text-xs font-semibold text-navy-500">{activeCase.treatment_type}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveCase(null)}
                aria-label="Close case details"
                className="rounded-full bg-surface p-2 text-navy-600 hover:bg-navy-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedExtraUrl ? (
              <div className="overflow-hidden rounded-2xl bg-surface-muted">
                <img
                  src={safeImageUrl(selectedExtraUrl)}
                  alt={`${activeCase.title} additional view`}
                  className="max-h-[55vh] w-full object-contain"
                />
              </div>
            ) : (
              <BeforeAfterSlider
                beforeUrl={activeCase.before_image_url}
                afterUrl={activeCase.after_image_url}
                title={activeCase.title}
                aspectClass="aspect-[16/10]"
              />
            )}

            {/* Thumbnail switcher for Comparison vs Additional Photos */}
            {activeCase.additional_images?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedExtraUrl(null)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    !selectedExtraUrl
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-navy-200 bg-white text-navy-600'
                  }`}
                >
                  Before / After Slider
                </button>
                {activeCase.additional_images.map((extra, i) => (
                  <button
                    key={extra.id}
                    type="button"
                    onClick={() => setSelectedExtraUrl(extra.url)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1 text-xs font-semibold transition ${
                      selectedExtraUrl === extra.url
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-navy-200 bg-white text-navy-600'
                    }`}
                  >
                    <img
                      src={safeImageUrl(extra.url)}
                      alt={extra.caption || `Photo ${i + 1}`}
                      className="h-7 w-7 rounded-md object-cover"
                    />
                    {extra.caption || `Photo ${i + 1}`}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 space-y-3 border-t border-navy-100 pt-5 text-sm leading-relaxed text-navy-700">
              {activeCase.description && <p>{activeCase.description}</p>}
              {activeCase.case_details && (
                <div className="rounded-2xl bg-surface p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
                    Clinical Case Notes
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-navy-700">
                    {activeCase.case_details}
                  </p>
                </div>
              )}
              <p className="text-[11px] text-navy-400">
                Privacy notice: Case photographs are shared strictly with documented consent and
                without identifying patient information. Individual clinical outcomes vary.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
