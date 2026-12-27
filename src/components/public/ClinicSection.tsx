import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Navigation,
  Calendar,
  CalendarOff,
} from 'lucide-react';
import {
  safeHttpUrl,
  safeMailtoHref,
  safePhoneHref,
  safeWhatsAppHref,
} from '@/lib/sanitize';
import type { ClinicDetails, DoctorProfile, SiteSettings } from '@/types/portfolio';

export function ClinicSection({
  clinic,
  doctor,
  settings,
}: {
  clinic: ClinicDetails;
  doctor: DoctorProfile;
  settings?: SiteSettings;
}) {
  const callHref = safePhoneHref(clinic.phone);
  const waHref = safeWhatsAppHref(clinic.whatsapp, doctor.full_name);
  const mailHref = safeMailtoHref(clinic.email);
  const mapsHref = safeHttpUrl(clinic.google_maps_url);

  return (
    <section id="clinic" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-navy-100 bg-surface shadow-elevated">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
                {settings?.clinicEyebrow || 'Clinic Information'}
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
                {clinic.clinic_name}
              </h2>
              {clinic.tagline && (
                <p className="mt-2 text-sm text-navy-600">{clinic.tagline}</p>
              )}

              <dl className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-navy-500">
                      Address
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-navy-800">
                      {clinic.address_line}
                      {clinic.city_state_zip && (
                        <>
                          <br />
                          {clinic.city_state_zip}
                        </>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/80">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-navy-500">
                      Contact
                    </dt>
                    <dd className="mt-1 space-y-1 text-sm text-navy-800">
                      {clinic.phone && (
                        <p>
                          {callHref ? (
                            <a href={callHref} className="font-semibold hover:text-teal-700">
                              {clinic.phone}
                            </a>
                          ) : (
                            clinic.phone
                          )}
                        </p>
                      )}
                      {clinic.email && (
                        <p>
                          {mailHref ? (
                            <a href={mailHref} className="break-all text-navy-600 hover:text-teal-700">
                              {clinic.email}
                            </a>
                          ) : (
                            clinic.email
                          )}
                        </p>
                      )}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Quick action buttons */}
              <div className="mt-9 flex flex-wrap gap-3">
                {callHref && (
                  <a
                    href={callHref}
                    className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-navy-800"
                  >
                    <Phone className="h-3.5 w-3.5 text-teal-300" />
                    Call Now
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                )}
                {mapsHref && (
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-5 py-3 text-xs font-semibold text-navy-800 transition hover:border-navy-400 hover:bg-navy-50"
                  >
                    <Navigation className="h-3.5 w-3.5 text-teal-600" />
                    Get Directions
                  </a>
                )}
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-5 py-3 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Book Appointment
                </a>
              </div>
            </div>

            {/* Hours side panel */}
            <div className="flex flex-col justify-between bg-navy-900 p-8 text-white sm:p-10 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
                  <Clock className="h-4 w-4" />
                  Opening Hours
                </div>

                <ul className="mt-6 space-y-3.5">
                  {clinic.opening_hours.map((entry) => (
                    <li
                      key={entry.day}
                      className="flex flex-col justify-between gap-1 border-b border-white/10 pb-3.5 text-sm sm:flex-row sm:items-center"
                    >
                      <span className="font-medium text-navy-100">{entry.day}</span>
                      <span
                        className={`text-xs font-semibold sm:text-right ${
                          entry.closed ? 'text-rose-300' : 'text-teal-200'
                        }`}
                      >
                        {entry.hours}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {clinic.weekly_holidays && (
                <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <CalendarOff className="h-5 w-5 shrink-0 text-teal-300" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-200">
                      Weekly Holiday
                    </p>
                    <p className="text-sm font-medium text-white">{clinic.weekly_holidays}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
