import { Link } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';
import { usePublishedProfile } from '@/hooks/usePublishedProfile';

export function PrivacyPolicy() {
  const { profile } = usePublishedProfile();

  return (
    <div className="min-h-screen bg-surface px-5 py-14 sm:px-8">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-navy-100 bg-white p-8 shadow-soft sm:p-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 hover:text-teal-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-medium text-navy-950">Privacy Policy</h1>
            <p className="text-xs text-navy-500">
              {profile.clinic.clinic_name} · {profile.doctor.full_name}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-navy-700">
          <section>
            <h2 className="font-display text-lg font-medium text-navy-950">
              1. Information Collected via Appointment Enquiries
            </h2>
            <p className="mt-2">
              When you voluntarily submit the appointment enquiry form on this website, we collect
              your name, phone number, optional email address, preferred date/time, treatment
              interest, and optional message solely to respond to your enquiry and coordinate
              appointment scheduling. Submitting an enquiry does not confirm an appointment.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-medium text-navy-950">
              2. No Sensitive Medical Records via Web Form
            </h2>
            <p className="mt-2">
              Please do not submit confidential medical histories, diagnostic reports, or payment
              information through the public enquiry form. Clinical details should only be shared
              directly during your consultation with the doctor.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-medium text-navy-950">
              3. Patient Photographs &amp; Consent
            </h2>
            <p className="mt-2">
              This portfolio never publishes patient photographs, case imagery, or testimonials
              without explicit, documented patient consent.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-medium text-navy-950">
              4. Data Protection &amp; Access Control
            </h2>
            <p className="mt-2">
              Enquiry submissions are stored in a protected database with strict access controls.
              Public visitors cannot read enquiry records. Only authorized clinic staff using
              protected credentials may review enquiries.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-medium text-navy-950">
              5. Contact for Privacy Requests
            </h2>
            <p className="mt-2">
              To request correction or deletion of an enquiry you submitted, please contact{' '}
              <strong>{profile.clinic.clinic_name}</strong>
              {profile.clinic.email ? ` at ${profile.clinic.email}` : ''}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
