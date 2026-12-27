import { motion } from 'framer-motion';
import {
  Stethoscope,
  ShieldCheck,
  Layers,
  Sparkles,
  Sun,
  AlignCenter,
  Smile,
  HeartPulse,
  Activity,
  Award,
  Check,
  type LucideIcon,
} from 'lucide-react';
import type { SiteSettings, SpecializationItem } from '@/types/portfolio';

const ICON_MAP: Record<string, LucideIcon> = {
  Stethoscope,
  ShieldCheck,
  Layers,
  Sparkles,
  Sun,
  AlignCenter,
  Smile,
  HeartPulse,
  Activity,
  Award,
  Check,
};

export function TreatmentsSection({
  items,
  settings,
}: {
  items: SpecializationItem[];
  settings?: SiteSettings;
}) {
  if (items.length === 0) return null;

  return (
    <section id="treatments" className="scroll-mt-24 bg-navy-950 py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
              {settings?.treatmentsEyebrow || 'Specializations & Treatments'}
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium text-white sm:text-4xl">
              {settings?.treatmentsHeading || 'Comprehensive dental care under one calm roof'}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-navy-200">
            {settings?.treatmentsSubtitle ||
              'Every treatment recommendation is personalized after a thorough clinical evaluation and clear discussion of your options.'}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => {
            const Icon = ICON_MAP[item.icon_name] ?? Sparkles;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.3) }}
                className="group flex flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-teal-400/40 hover:bg-white/[0.08]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-300 ring-1 ring-teal-400/30 transition group-hover:bg-teal-500 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  {item.category && (
                    <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy-200">
                      {item.category}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 font-display text-lg font-medium text-white">
                  {item.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-200">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
