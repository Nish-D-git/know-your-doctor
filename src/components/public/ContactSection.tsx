import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Send,
  Info,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  Copy,
  Check,
  Clock,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import {
  buildEnquiryWhatsAppHref,
  safeHttpUrl,
  safeMailtoHref,
  safeMapEmbedUrl,
  safePhoneHref,
  safeWhatsAppHref,
} from '@/lib/sanitize';
import { submitAppointmentEnquiry } from '@/services/publicService';
import type {
  ClinicDetails,
  DoctorProfile,
  SiteSettings,
  SpecializationItem,
} from '@/types/portfolio';

interface ContactSectionProps {
  clinic: ClinicDetails;
  doctor: DoctorProfile;
  specializations: SpecializationItem[];
  settings?: SiteSettings;
  isPreview?: boolean;
}

interface SubmittedSummary {
  referenceId: string;
  patientName: string;
  phone: string;
  treatment: string;
  preferredDate: string;
  preferredTime: string;
  whatsappHref: string | null;
}

const INITIAL_FORM = {
  patient_name: '',
  phone: '',
  email: '',
  preferred_date: '',
  preferred_time: 'Flexible',
  treatment_interest: '',
  message: '',
};

const TIME_SLOTS = [
  { id: 'Morning', label: 'Morning', sub: '9 AM – 1 PM' },
  { id: 'Afternoon', label: 'Afternoon', sub: '1 PM – 5 PM' },
  { id: 'Evening', label: 'Evening', sub: '5 PM – 8 PM' },
  { id: 'Flexible', label: 'Flexible', sub: 'Any time' },
] as const;

function makeReferenceId(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `KYD-${random}`;
}

export function ContactSection({
  clinic,
  doctor,
  specializations,
  settings,
  isPreview = false,
}: ContactSectionProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<SubmittedSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedClinic, setCopiedClinic] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  const mapEmbed = safeMapEmbedUrl(clinic.map_embed_url);
  const mapsLink = safeHttpUrl(clinic.google_maps_url);
  const callHref = safePhoneHref(clinic.phone);
  const mailHref = safeMailtoHref(clinic.email);
  const waHref = safeWhatsAppHref(clinic.whatsapp, doctor.full_name);

  const quickChips = specializations.slice(0, 5);

  async function copyText(text: string, onDone: (state: boolean) => void) {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      window.setTimeout(() => onDone(false), 2200);
    } catch {
      // Clipboard unavailable in restricted context
    }
  }

  function handleCopyClinicDetails() {
    const lines = [
      clinic.clinic_name,
      `${clinic.address_line}${clinic.city_state_zip ? `, ${clinic.city_state_zip}` : ''}`,
      clinic.phone ? `Phone: ${clinic.phone}` : '',
      clinic.email ? `Email: ${clinic.email}` : '',
    ].filter(Boolean);
    void copyText(lines.join('\n'), setCopiedClinic);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isPreview) {
      setError('Enquiry submission is paused while previewing an unpublished draft.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const referenceId = makeReferenceId();
    const messageWithRef = form.message.trim()
      ? `${form.message.trim()}\n[Ref: ${referenceId}]`
      : `[Ref: ${referenceId}]`;

    const result = await submitAppointmentEnquiry({
      ...form,
      message: messageWithRef,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Could not submit enquiry.');
      return;
    }

    setSubmittedSummary({
      referenceId,
      patientName: form.patient_name.trim(),
      phone: form.phone.trim(),
      treatment: form.treatment_interest || 'General Consultation',
      preferredDate: form.preferred_date,
      preferredTime: form.preferred_time,
      whatsappHref: buildEnquiryWhatsAppHref(clinic.whatsapp, {
        doctorName: doctor.full_name,
        patientName: form.patient_name.trim(),
        phone: form.phone.trim(),
        preferredDate: form.preferred_date,
        preferredTime: form.preferred_time,
        treatment: form.treatment_interest || 'General Consultation',
        message: form.message.trim()
          ? `${form.message.trim()} (Ref: ${referenceId})`
          : `Ref: ${referenceId}`,
      }),
    });
    setForm(INITIAL_FORM);
  }

  return (
    <section id="contact" className="scroll-mt-24 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
            {settings?.contactEyebrow || 'Contact & Enquiries'}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-navy-950 sm:text-4xl">
            {settings?.contactHeading || 'Request an appointment enquiry'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-navy-600">
            {settings?.contactSubtitle ||
              'Share your preferred timing and reason for visit. Our clinic desk will follow up directly to confirm availability.'}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Contact summary + copy card + map */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-3xl border border-navy-100 bg-surface p-6 sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-medium text-navy-950">
                    {clinic.clinic_name}
                  </h3>
                  {clinic.weekly_holidays && (
                    <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-navy-500">
                      <Clock className="h-3 w-3 text-teal-600" />
                      Weekly off: {clinic.weekly_holidays}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCopyClinicDetails}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-navy-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-navy-700 transition hover:border-teal-400 hover:text-teal-800 active:scale-95"
                >
                  {copiedClinic ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-navy-500" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <ul className="mt-6 space-y-4 text-sm text-navy-700">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <span>
                    {clinic.address_line}
                    {clinic.city_state_zip && `, ${clinic.city_state_zip}`}
                  </span>
                </li>
                {clinic.phone && (
                  <li className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-teal-600" />
                    {callHref ? (
                      <a href={callHref} className="font-semibold hover:text-teal-700">
                        {clinic.phone}
                      </a>
                    ) : (
                      <span>{clinic.phone}</span>
                    )}
                  </li>
                )}
                {clinic.email && (
                  <li className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-teal-600" />
                    {mailHref ? (
                      <a href={mailHref} className="break-all hover:text-teal-700">
                        {clinic.email}
                      </a>
                    ) : (
                      <span>{clinic.email}</span>
                    )}
                  </li>
                )}
                {waHref && (
                  <li className="flex items-center gap-3">
                    <MessageCircle className="h-4 w-4 shrink-0 text-teal-600" />
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-teal-700 hover:underline"
                    >
                      Direct WhatsApp Chat
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {mapEmbed ? (
              <div className="overflow-hidden rounded-3xl border border-navy-100 shadow-soft">
                <iframe
                  title={`Map location for ${clinic.clinic_name}`}
                  src={mapEmbed}
                  className="h-72 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  sandbox="allow-scripts allow-same-origin"
                />
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-start justify-center rounded-3xl border border-navy-100 bg-navy-950 p-8 text-white shadow-soft">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
                  <MapPin className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl font-medium text-white">
                  Visit the Clinic
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-navy-200">
                  Get turn-by-turn directions, parking details, and the exact clinic entrance on
                  Google Maps.
                </p>
                {mapsLink && (
                  <a
                    href={mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-navy-950 transition hover:bg-teal-50"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-3.5 w-3.5 text-teal-700" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Appointment Enquiry Form */}
          <div className="rounded-[2rem] border border-navy-100 bg-surface p-6 shadow-soft sm:p-10 lg:col-span-7">
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-teal-200/80 bg-teal-50/80 p-4 text-xs leading-relaxed text-teal-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <p>
                <strong className="font-semibold">Please note: </strong>
                {clinic.appointment_note ||
                  'Submitting an enquiry does not confirm an appointment. Our clinic team will contact you to confirm availability.'}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {submittedSummary ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, scale: 0.97, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-3xl border border-teal-200 bg-white p-7 text-center sm:p-9"
                >
                  <motion.span
                    initial={{ scale: 0.7 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                    className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-600 ring-8 ring-teal-50/60"
                  >
                    <CheckCircle2 className="h-8 w-8" />
                  </motion.span>

                  <h3 className="mt-5 font-display text-2xl font-medium text-navy-950 sm:text-3xl">
                    Enquiry received
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-navy-600">
                    Thank you, <strong>{submittedSummary.patientName}</strong>. Our clinic desk
                    will contact you shortly. Please remember this enquiry does{' '}
                    <strong>not</strong> confirm an appointment until confirmed by our team.
                  </p>

                  {/* Enquiry Summary Card */}
                  <div className="mx-auto mt-6 max-w-md rounded-2xl border border-navy-100 bg-surface p-4 text-left text-xs">
                    <div className="flex items-center justify-between border-b border-navy-100 pb-2.5">
                      <span className="font-semibold uppercase tracking-[0.12em] text-navy-500">
                        Reference
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyText(submittedSummary.referenceId, setCopiedRef)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-mono text-xs font-bold text-navy-900 ring-1 ring-navy-200 transition hover:ring-teal-400"
                      >
                        {submittedSummary.referenceId}
                        {copiedRef ? (
                          <Check className="h-3 w-3 text-teal-600" />
                        ) : (
                          <Copy className="h-3 w-3 text-navy-400" />
                        )}
                      </button>
                    </div>
                    <dl className="mt-3 space-y-2 text-navy-700">
                      <div className="flex justify-between gap-2">
                        <dt className="text-navy-500">Reason</dt>
                        <dd className="font-semibold text-navy-900">{submittedSummary.treatment}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-navy-500">Contact</dt>
                        <dd className="font-semibold text-navy-900">{submittedSummary.phone}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-navy-500">Preferred Slot</dt>
                        <dd className="font-semibold text-navy-900">
                          {submittedSummary.preferredDate || 'Flexible date'} ·{' '}
                          {submittedSummary.preferredTime}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    {submittedSummary.whatsappHref && (
                      <a
                        href={submittedSummary.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-6 py-3 text-xs font-semibold text-white shadow-soft transition hover:bg-teal-700 active:scale-95"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Send Summary on WhatsApp
                      </a>
                    )}
                    <Button variant="outline" onClick={() => setSubmittedSummary(null)}>
                      Send Another Enquiry
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-5"
                  noValidate
                >
                  {/* Quick Treatment Chips for instant 1-tap selection */}
                  {quickChips.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-navy-700">
                        <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                        Quick Select Concern
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {quickChips.map((spec) => {
                          const selected = form.treatment_interest === spec.title;
                          return (
                            <button
                              key={spec.id}
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  treatment_interest: selected ? '' : spec.title,
                                })
                              }
                              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                                selected
                                  ? 'bg-navy-900 text-white shadow-sm'
                                  : 'border border-navy-200/80 bg-white text-navy-700 hover:border-teal-400 hover:text-teal-800'
                              }`}
                            >
                              {spec.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Input
                      label="Full Name"
                      required
                      placeholder="Your full name"
                      value={form.patient_name}
                      onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
                      maxLength={140}
                      autoComplete="name"
                    />
                    <Input
                      label="Phone Number"
                      required
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      maxLength={40}
                      autoComplete="tel"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Input
                      label="Email Address"
                      type="email"
                      placeholder="you@example.com (optional)"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      maxLength={254}
                      autoComplete="email"
                    />
                    <div>
                      <label
                        htmlFor="treatment-interest"
                        className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-700"
                      >
                        Treatment / Reason
                      </label>
                      <select
                        id="treatment-interest"
                        value={form.treatment_interest}
                        onChange={(e) => setForm({ ...form, treatment_interest: e.target.value })}
                        className="w-full rounded-xl border border-navy-200/80 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      >
                        <option value="">General Consultation</option>
                        {specializations.map((spec) => (
                          <option key={spec.id} value={spec.title}>
                            {spec.title}
                          </option>
                        ))}
                        <option value="Other">Other Dental Concern</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="max-w-xs">
                      <Input
                        label="Preferred Date"
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={form.preferred_date}
                        onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                      />
                    </div>

                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-navy-700">
                        <Calendar className="h-3.5 w-3.5 text-teal-600" />
                        Preferred Time Window
                      </p>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {TIME_SLOTS.map((slot) => {
                          const active = form.preferred_time === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setForm({ ...form, preferred_time: slot.id })}
                              className={`rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                                active
                                  ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                                  : 'border-navy-200/80 bg-white text-navy-800 hover:border-teal-400'
                              }`}
                            >
                              <p className="text-xs font-bold">{slot.label}</p>
                              <p
                                className={`mt-0.5 text-[10px] ${
                                  active ? 'text-teal-200' : 'text-navy-500'
                                }`}
                              >
                                {slot.sub}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <Textarea
                    label="Message / Questions"
                    rows={3}
                    placeholder="Share any questions or preferred timings. Please avoid entering sensitive medical records here."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    maxLength={1500}
                  />

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="alert"
                        className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 ring-1 ring-rose-200"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <div className="flex flex-col items-start justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                    <p className="text-[11px] text-navy-500">
                      Your details are used solely to respond to this enquiry.
                    </p>
                    <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                      <Send className="h-4 w-4 text-teal-300" />
                      {submitting ? 'Sending Enquiry…' : 'Submit Enquiry'}
                    </Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
