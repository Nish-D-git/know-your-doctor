import { motion } from 'framer-motion';
import { HeartHandshake, Quote, Sparkles, Compass } from 'lucide-react';
import type { DoctorProfile, SiteSettings } from '@/types/portfolio';

export function AboutSection({
  doctor,
  settings,
}: {
  doctor: DoctorProfile;
  settings?: SiteSettings;
}) {
  return (
    <section id="about" className="scroll-mt-24 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              {settings?.aboutEyebrow || 'About the Doctor'}
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-navy-950 sm:text-4xl">
              {settings?.aboutHeading || `Getting to know ${doctor.full_name}`}
            </h2>
            <p className="mt-4 text-sm font-medium text-navy-500">
              {doctor.specialization_summary}
            </p>

            {doctor.philosophy && (
              <blockquote className="mt-8 rounded-3xl border border-teal-100 bg-teal-50/60 p-6">
                <Quote className="h-6 w-6 text-teal-600/70" />
                <p className="mt-3 font-display text-lg leading-relaxed text-navy-900">
                  “{doctor.philosophy}”
                </p>
                <footer className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
                  Clinical Philosophy
                </footer>
              </blockquote>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="flex flex-col gap-8 lg:col-span-7"
          >
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-navy-500">
                Professional Introduction
              </h3>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-navy-700">
                {doctor.about_intro}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-3xl border border-navy-100 bg-surface p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-medium text-navy-950">
                  Approach to Patient Care
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">
                  {doctor.patient_care_approach}
                </p>
              </div>

              <div className="rounded-3xl border border-navy-100 bg-surface p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white">
                  <Compass className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-medium text-navy-950">
                  Practice Snapshot
                </h3>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex items-center justify-between border-b border-navy-100 pb-2">
                    <dt className="text-navy-500">Designation</dt>
                    <dd className="text-right font-semibold text-navy-900">{doctor.designation}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-navy-100 pb-2">
                    <dt className="text-navy-500">Experience</dt>
                    <dd className="font-semibold text-navy-900">{doctor.years_of_experience}</dd>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <dt className="text-navy-500">Qualifications</dt>
                    <dd className="max-w-[60%] text-right font-semibold text-navy-900">
                      {doctor.qualifications_summary}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {doctor.professional_interests?.length > 0 && (
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-navy-500">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                  Professional Interests
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {doctor.professional_interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-navy-200/80 bg-white px-4 py-1.5 text-xs font-semibold text-navy-800 shadow-sm"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
