import { motion } from 'framer-motion';
import { ArrowDownRight, Calendar, Award, Building2, ShieldCheck } from 'lucide-react';
import { safeImageUrl } from '@/lib/sanitize';
import type { ClinicDetails, DoctorProfile, SiteSettings } from '@/types/portfolio';

interface HeroSectionProps {
  doctor: DoctorProfile;
  clinic: ClinicDetails;
  settings: SiteSettings;
  portraitOverrideUrl?: string;
}

export function HeroSection({ doctor, clinic, settings, portraitOverrideUrl }: HeroSectionProps) {
  const portraitSrc = safeImageUrl(portraitOverrideUrl || doctor.portrait_url);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-surface pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      {/* Subtle architectural navy backdrop slab on the right creating the layered overlap effect */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 hidden h-[92%] w-[41%] rounded-bl-[4rem] bg-navy-900 lg:block"
      >
        <div className="h-full w-full bg-[radial-gradient(circle_at_75%_25%,rgba(60,180,178,0.22),transparent_55%)]" />
      </div>

      {/* Delicate off-white geometric glow behind headline */}
      <div
        aria-hidden="true"
        className="bg-clinical-grid pointer-events-none absolute inset-y-0 left-0 w-full opacity-60 lg:w-[64%]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-6">
          {/* Left editorial typography block */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 lg:col-span-7 lg:pr-10"
          >
            <div className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-navy-200/80 bg-white/95 px-4 py-1.5 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-800">
                {settings.brandLabel || 'Know Your Doctor'}
              </span>
            </div>

            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              {doctor.designation}
            </p>

            {/* Large editorial name sits cleanly beside & visually anchored with the overlapping portrait */}
            <h1 className="mt-3 break-words font-display text-[clamp(2rem,6vw,4.85rem)] font-medium leading-[1.05] tracking-[-0.02em] text-navy-950">
              {doctor.full_name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-navy-700">
              {doctor.qualifications_summary && (
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-teal-600" />
                  {doctor.qualifications_summary}
                </span>
              )}
              {clinic.clinic_name && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-teal-600" />
                  {clinic.clinic_name}
                </span>
              )}
            </div>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-navy-600 sm:text-[17px]">
              {doctor.hero_intro}
            </p>

            {/* Signature action row */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3.5 text-sm font-semibold text-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:bg-navy-800"
              >
                <Calendar className="h-4 w-4 text-teal-300" />
                {settings.heroPrimaryCta || 'Book an Appointment'}
              </a>
              <a
                href="#about"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-navy-200 bg-white px-6 py-3.5 text-sm font-semibold text-navy-800 transition duration-200 hover:border-navy-400 hover:bg-navy-50/70"
              >
                {settings.heroSecondaryCta || 'Explore My Profile'}
                <ArrowDownRight className="h-4 w-4 text-teal-600" />
              </a>
            </div>

            {/* Clean trust strip */}
            <div className="mt-10 grid max-w-lg grid-cols-2 gap-6 border-t border-navy-200/70 pt-6 sm:grid-cols-3">
              <div>
                <p className="font-display text-2xl font-semibold text-navy-950">
                  {doctor.years_of_experience || '—'}
                </p>
                <p className="mt-0.5 text-xs font-medium text-navy-500">
                  {settings.heroExperienceLabel || 'Clinical Experience'}
                </p>
              </div>
              <div>
                <p className="truncate font-display text-lg font-semibold leading-8 text-navy-950">
                  {clinic.clinic_name}
                </p>
                <p className="mt-0.5 text-xs font-medium text-navy-500">
                  {settings.heroClinicLabel || 'Primary Clinic'}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="inline-flex items-center gap-1 text-sm font-semibold leading-8 text-teal-700">
                  <ShieldCheck className="h-4 w-4" />
                  {settings.heroTrustTitle || 'Patient-First'}
                </p>
                <p className="mt-0.5 text-xs font-medium text-navy-500">
                  {settings.heroTrustSubtitle || 'Transparent Care'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right overlapping editorial portrait frame */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 lg:col-span-5 lg:-ml-16"
          >
            {/* Mobile backdrop panel for balanced framing */}
            <div
              aria-hidden="true"
              className="absolute -right-2 -top-3 h-[88%] w-[88%] rounded-[2rem] bg-navy-900 sm:-right-4 sm:-top-4 lg:hidden"
            />

            {/* Subtle teal accent hairline frame behind the portrait */}
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -left-4 hidden h-2/3 w-2/3 rounded-[2rem] border border-teal-400/40 lg:block"
            />

            <figure className="relative overflow-hidden rounded-[2rem] border-[6px] border-white bg-[#dfe4e8] shadow-portrait">
              <div className="aspect-[3/4] w-full">
                <img
                  src={portraitSrc}
                  alt={doctor.portrait_alt || `Portrait of ${doctor.full_name}`}
                  className="h-full w-full object-cover object-top"
                  loading="eager"
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy-950/60 via-navy-950/20 to-transparent" />
              <figcaption className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
                <div className="rounded-2xl border border-white/25 bg-white/90 px-4 py-2.5 shadow-sm backdrop-blur-md">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                    {doctor.designation}
                  </p>
                  <p className="text-xs font-semibold text-navy-900">
                    {doctor.registration_number || settings.heroBadgeFallback || 'Verified Profile'}
                  </p>
                </div>
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
