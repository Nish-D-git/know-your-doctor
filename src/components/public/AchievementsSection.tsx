import { motion } from 'framer-motion';
import { Award, BadgeCheck, BookOpen, Users, Mic2, Wrench, Star } from 'lucide-react';
import type { AchievementCategory, AchievementItem, SiteSettings } from '@/types/portfolio';

const CATEGORY_ICON: Record<AchievementCategory, typeof Award> = {
  Award: Award,
  Certification: BadgeCheck,
  Conference: Mic2,
  Workshop: Wrench,
  Publication: BookOpen,
  Membership: Users,
  Other: Star,
};

export function AchievementsSection({
  items,
  settings,
}: {
  items: AchievementItem[];
  settings?: SiteSettings;
}) {
  if (items.length === 0) return null;

  return (
    <section id="achievements" className="scroll-mt-24 bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
            {settings?.achievementsEyebrow || 'Recognition & Continuing Education'}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
            {settings?.achievementsHeading || 'Achievements & Awards'}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => {
            const Icon = CATEGORY_ICON[item.category] ?? Award;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="flex flex-col rounded-3xl border border-navy-100 bg-white p-6 shadow-soft transition hover:border-teal-200 hover:shadow-elevated"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-teal-800">
                    <Icon className="h-3.5 w-3.5" />
                    {item.category}
                  </span>
                  {item.year && (
                    <span className="text-xs font-semibold text-navy-400">{item.year}</span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-lg font-medium text-navy-950">
                  {item.title}
                </h3>
                {item.issuer && (
                  <p className="mt-1 text-xs font-semibold text-teal-700">{item.issuer}</p>
                )}
                {item.description && (
                  <p className="mt-3 text-sm leading-relaxed text-navy-600">{item.description}</p>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
