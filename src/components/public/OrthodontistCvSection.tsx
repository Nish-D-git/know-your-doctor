import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileBadge2,
  GraduationCap,
  Briefcase,
  Award,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Printer,
  CheckCircle2,
  Languages,
} from 'lucide-react';
import { safeImageUrl, safeMailtoHref, safePhoneHref } from '@/lib/sanitize';
import type { PortfolioSnapshot } from '@/types/portfolio';

type CvTab = 'overview' | 'education' | 'specializations' | 'experience' | 'awards' | 'contact';

const TABS: { id: CvTab; label: string; icon: typeof FileBadge2 }[] = [
  { id: 'overview', label: 'Overview', icon: FileBadge2 },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'specializations', label: 'Specializations', icon: Sparkles },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'awards', label: 'Awards & Memberships', icon: Award },
  { id: 'contact', label: 'Clinic & Contact', icon: MapPin },
];

export function OrthodontistCvSection({
  snapshot,
  portraitOverrideUrl,
}: {
  snapshot: PortfolioSnapshot;
  portraitOverrideUrl?: string;
}) {
  const [activeTab, setActiveTab] = useState<CvTab>('overview');
  const cv = snapshot.orthodontistCv ?? {
    enabled: true,
    heading: 'Know Your Orthodontist',
    subtitle: 'Interactive Digital Curriculum Vitae — Qualifications, Specializations & Credentials',
    orthodontic_focus: snapshot.doctor.specialization_summary,
    clinical_highlights: [],
    languages_spoken: [],
    memberships_summary: '',
  };

  if (cv.enabled === false) return null;

  const { doctor, clinic, education, experience, specializations, achievements } = snapshot;
  const portraitSrc = safeImageUrl(portraitOverrideUrl || doctor.portrait_url);
  const callHref = safePhoneHref(clinic.phone);
  const mailHref = safeMailtoHref(clinic.email);

  return (
    <section id="orthodontist" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              Curriculum Vitae
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
              {cv.heading || 'Know Your Orthodontist'}
            </h2>
            {cv.subtitle && <p className="mt-2 text-sm text-navy-600">{cv.subtitle}</p>}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex w-fit items-center gap-2 rounded-full border border-navy-200 bg-surface px-4 py-2.5 text-xs font-semibold text-navy-800 transition hover:border-teal-400 hover:bg-teal-50"
          >
            <Printer className="h-4 w-4 text-teal-600" />
            Print / Save CV
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="mt-10 overflow-hidden rounded-[2rem] border border-navy-100 bg-surface shadow-elevated"
        >
          {/* CV Header */}
          <div className="grid grid-cols-1 gap-6 bg-navy-900 p-6 text-white sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5 lg:col-span-8">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-white/30 bg-[#dfe4e8] sm:h-28 sm:w-24">
                <img
                  src={portraitSrc}
                  alt={doctor.portrait_alt || doctor.full_name}
                  className="h-full w-full object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-300">
                  {doctor.designation}
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-white sm:text-3xl">
                  {doctor.full_name}
                </h3>
                <p className="mt-1 text-xs text-navy-200 sm:text-sm">
                  {doctor.qualifications_summary}
                  {doctor.years_of_experience ? ` · ${doctor.years_of_experience}` : ''}
                </p>
                {doctor.registration_number && (
                  <p className="mt-1 text-[11px] font-medium text-teal-200/90">
                    Reg: {doctor.registration_number}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 lg:col-span-4 lg:justify-end">
              {callHref && (
                <a
                  href={callHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <Phone className="h-3.5 w-3.5 text-teal-300" /> Call Clinic
                </a>
              )}
              {mailHref && (
                <a
                  href={mailHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-500"
                >
                  <Mail className="h-3.5 w-3.5" /> Email
                </a>
              )}
            </div>
          </div>

          {/* Interactive Tabs (scrollable cleanly on mobile) */}
          <div className="no-print no-scrollbar flex snap-x gap-1.5 overflow-x-auto border-b border-navy-100 bg-white px-4 py-3 sm:px-6">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-navy-600 hover:bg-surface-muted hover:text-navy-950'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-teal-300' : 'text-teal-600'}`} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Active Tab Content */}
          <div className="p-6 sm:p-8 lg:p-10">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-7">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                      Professional Introduction
                    </h4>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-navy-700 sm:text-[15px]">
                      {doctor.about_intro}
                    </p>
                  </div>
                  {cv.orthodontic_focus && (
                    <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-5">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-800">
                        Dental &amp; Orthodontic Focus
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-navy-800">
                        {cv.orthodontic_focus}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-5 lg:col-span-5">
                  {cv.clinical_highlights?.length > 0 && (
                    <div className="rounded-2xl border border-navy-100 bg-white p-5">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
                        Clinical Highlights
                      </h4>
                      <ul className="mt-3 space-y-2.5">
                        {cv.clinical_highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm text-navy-800">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {cv.languages_spoken?.length > 0 && (
                    <div className="rounded-2xl border border-navy-100 bg-white p-5">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
                        <Languages className="h-3.5 w-3.5 text-teal-600" /> Languages Spoken
                      </h4>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {cv.languages_spoken.map((lang) => (
                          <span
                            key={lang}
                            className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-navy-700"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {education.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-navy-100 bg-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-lg font-medium text-navy-950">{item.degree}</h4>
                      {item.graduation_year && (
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                          {item.graduation_year}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-navy-700">{item.institution}</p>
                    {item.university && <p className="text-xs text-navy-500">{item.university}</p>}
                    {item.certifications && (
                      <p className="mt-3 border-t border-navy-100 pt-2.5 text-xs text-navy-600">
                        {item.certifications}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'specializations' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {specializations.map((spec) => (
                  <div key={spec.id} className="rounded-2xl border border-navy-100 bg-white p-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                      {spec.category}
                    </p>
                    <h4 className="mt-1 font-display text-lg font-medium text-navy-950">{spec.title}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-navy-600">{spec.description}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-4">
                {experience.map((exp) => (
                  <div key={exp.id} className="rounded-2xl border border-navy-100 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-teal-700">{exp.organization}</p>
                        <h4 className="font-display text-lg font-medium text-navy-950">{exp.position}</h4>
                      </div>
                      <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-navy-700">
                        {exp.duration}
                      </span>
                    </div>
                    {exp.responsibilities?.length > 0 && (
                      <ul className="mt-3 space-y-1.5 text-xs text-navy-600 sm:text-sm">
                        {exp.responsibilities.map((r) => (
                          <li key={r} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                            {r}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'awards' && (
              <div className="space-y-5">
                {cv.memberships_summary && (
                  <p className="rounded-2xl border border-teal-100 bg-teal-50/60 p-4 text-sm text-teal-900">
                    {cv.memberships_summary}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="rounded-2xl border border-navy-100 bg-white p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy-700">
                          {ach.category}
                        </span>
                        <span className="text-xs font-semibold text-navy-400">{ach.year}</span>
                      </div>
                      <h4 className="mt-2 font-display text-lg font-medium text-navy-950">{ach.title}</h4>
                      {ach.issuer && <p className="text-xs font-semibold text-teal-700">{ach.issuer}</p>}
                      {ach.description && (
                        <p className="mt-2 text-xs leading-relaxed text-navy-600">{ach.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-navy-100 bg-white p-6">
                  <h4 className="font-display text-xl font-medium text-navy-950">
                    {clinic.clinic_name}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-navy-700">
                    {clinic.address_line}
                    {clinic.city_state_zip ? `, ${clinic.city_state_zip}` : ''}
                  </p>
                  <div className="mt-4 space-y-2 text-sm text-navy-700">
                    {clinic.phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-teal-600" /> {clinic.phone}
                      </p>
                    )}
                    {clinic.email && (
                      <p className="flex items-center gap-2 break-all">
                        <Mail className="h-4 w-4 text-teal-600" /> {clinic.email}
                      </p>
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-navy-100 bg-white p-6">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                    Clinic Hours
                  </h4>
                  <ul className="mt-3 space-y-2.5 text-sm">
                    {clinic.opening_hours.map((entry) => (
                      <li key={entry.day} className="flex justify-between gap-2 border-b border-navy-100 pb-2">
                        <span className="text-navy-700">{entry.day}</span>
                        <span className="font-semibold text-navy-900">{entry.hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
