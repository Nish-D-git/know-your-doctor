import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShieldAlert, Expand } from 'lucide-react';
import { safeImageUrl } from '@/lib/sanitize';
import type { GalleryItem, SiteSettings } from '@/types/portfolio';

interface GallerySectionProps {
  items: GalleryItem[];
  overrideUrls?: Record<string, string>;
  settings?: SiteSettings;
}

export function GallerySection({ items, overrideUrls = {}, settings }: GallerySectionProps) {
  const [active, setActive] = useState<GalleryItem | null>(null);

  const visibleItems = items.filter((item) => item.consent_confirmed !== false);
  if (visibleItems.length === 0) return null;

  return (
    <section id="gallery" className="scroll-mt-24 bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              {settings?.galleryEyebrow || 'Clinic & Facilities'}
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
              {settings?.galleryHeading || 'Gallery'}
            </h2>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-navy-200/80 bg-white px-4 py-1.5 text-xs font-medium text-navy-600">
            <ShieldAlert className="h-3.5 w-3.5 text-teal-600" />
            {settings?.galleryPrivacyNote || 'Patient photos are never displayed without explicit consent.'}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => {
            const imgSrc = safeImageUrl(overrideUrls[item.id] || item.image_url);
            return (
              <motion.figure
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="group relative overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-soft"
              >
                <button
                  type="button"
                  onClick={() => setActive(item)}
                  className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
                    <img
                      src={imgSrc}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/60 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-navy-800 backdrop-blur">
                      {item.category}
                    </span>
                  </div>
                  <figcaption className="p-5">
                    <h3 className="font-display text-lg font-medium text-navy-950">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1.5 text-xs leading-relaxed text-navy-600">{item.caption}</p>
                    )}
                  </figcaption>
                </button>
              </motion.figure>
            );
          })}
        </div>
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 z-10 rounded-full bg-navy-950/75 p-2 text-white transition hover:bg-navy-950"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={safeImageUrl(overrideUrls[active.id] || active.image_url)}
              alt={active.title}
              className="max-h-[72vh] w-full bg-surface-muted object-contain"
            />
            <div className="p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                {active.category}
              </p>
              <h3 className="mt-1 font-display text-xl font-medium text-navy-950">
                {active.title}
              </h3>
              {active.caption && (
                <p className="mt-2 text-sm text-navy-600">{active.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
