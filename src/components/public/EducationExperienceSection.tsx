import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, MapPin, CheckCircle2 } from 'lucide-react';
import type { EducationItem, ExperienceItem, SiteSettings } from '@/types/portfolio';

export function EducationSection({
  items,
  settings,
}: {
  items: EducationItem[];
  settings?: SiteSettings;
}) {
  if (items.length === 0) return null;

  return (
    <section id="education" className="scroll-mt-24 bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
            {settings?.educationEyebrow || 'Academic Credentials'}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
            {settings?.educationHeading || 'Education & Qualifications'}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {items.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group rounded-3xl border border-navy-100 bg-white p-7 shadow-soft transition hover:border-teal-200 hover:shadow-elevated"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
                  <GraduationCap className="h-6 w-6" />
                </span>
                {item.graduation_year && (
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200/70">
                    {item.graduation_year}
                  </span>
                )}
              </div>

              <h3 className="mt-5 font-display text-xl font-medium text-navy-950">
                {item.degree}
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-navy-700">{item.institution}</p>
              {item.university && (
                <p className="mt-1 text-sm text-navy-500">{item.university}</p>
              )}
              {item.certifications && (
                <p className="mt-4 border-t border-navy-100 pt-4 text-xs leading-relaxed text-navy-600">
                  <span className="font-semibold text-navy-800">Certifications: </span>
                  {item.certifications}
                </p>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ExperienceSection({
  items,
  settings,
}: {
  items: ExperienceItem[];
  settings?: SiteSettings;
}) {
  if (items.length === 0) return null;

  return (
    <section id="experience" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
            {settings?.experienceEyebrow || 'Clinical Journey'}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
            {settings?.experienceHeading || 'Professional Experience'}
          </h2>
        </div>

        <ol className="relative mt-12 space-y-8 border-l-2 border-navy-100 pl-6 sm:pl-10">
          {items.map((item, idx) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white sm:-left-[49px] ${
                  item.is_current ? 'bg-teal-500' : 'bg-navy-300'
                }`}
              />
              <div className="rounded-3xl border border-navy-100 bg-surface p-6 transition hover:bg-white hover:shadow-soft sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
                        <Briefcase className="h-3.5 w-3.5" />
                        {item.organization}
                      </span>
                      {item.is_current && (
                        <span className="rounded-full bg-teal-600 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                          Current
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-xl font-medium text-navy-950 sm:text-2xl">
                      {item.position}
                    </h3>
                  </div>

                  <div className="flex flex-col items-start gap-1 text-xs font-semibold text-navy-600 sm:items-end">
                    <span className="rounded-full border border-navy-200/80 bg-white px-3 py-1">
                      {item.duration}
                    </span>
                    {item.location && (
                      <span className="inline-flex items-center gap-1 text-navy-500">
                        <MapPin className="h-3 w-3" />
                        {item.location}
                      </span>
                    )}
                  </div>
                </div>

                {item.responsibilities?.length > 0 && (
                  <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {item.responsibilities.map((resp) => (
                      <li key={resp} className="flex items-start gap-2.5 text-sm text-navy-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
