import { Plus, Trash2, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { ImageUploader } from './ImageUploader';
import { safeImageUrl } from '@/lib/sanitize';
import type { ClinicDetails, DoctorProfile, OpeningHour } from '@/types/portfolio';

interface DoctorEditorProps {
  doctor: DoctorProfile;
  clinicName: string;
  portraitPreviewUrl?: string;
  onChange: (next: DoctorProfile) => void;
  onClinicNameChange: (name: string) => void;
  onPortraitUploaded: (payload: { storagePath: string; previewUrl: string }) => void;
}

export function DoctorProfileEditor({
  doctor,
  clinicName,
  portraitPreviewUrl,
  onChange,
  onClinicNameChange,
  onPortraitUploaded,
}: DoctorEditorProps) {
  const interestsText = doctor.professional_interests.join('\n');

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-100 pb-4">
          <div>
            <h3 className="font-display text-xl font-medium text-navy-950">Identity &amp; Portrait</h3>
            <p className="text-xs text-navy-500">Shown prominently in the hero section.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-navy-200 bg-surface px-3.5 py-1.5 text-xs font-semibold text-navy-700">
            <input
              type="checkbox"
              checked={doctor.is_placeholder}
              onChange={(e) => onChange({ ...doctor, is_placeholder: e.target.checked })}
              className="h-3.5 w-3.5 rounded border-navy-300 text-teal-600 focus:ring-teal-500"
            />
            Internal placeholder record
          </label>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <div className="relative overflow-hidden rounded-3xl border border-navy-100 bg-[#dfe4e8]">
              <div className="aspect-[3/4]">
                <img
                  src={safeImageUrl(portraitPreviewUrl || doctor.portrait_url)}
                  alt={doctor.portrait_alt}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              {doctor.portrait_is_draft && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow">
                  <EyeOff className="h-3 w-3" />
                  Draft Portrait
                </span>
              )}
            </div>
            <ImageUploader
              folder="portraits"
              label="Upload New Portrait"
              onUploaded={onPortraitUploaded}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            <Input
              label="Full Name"
              required
              value={doctor.full_name}
              onChange={(e) => onChange({ ...doctor, full_name: e.target.value })}
            />
            <Input
              label="Designation"
              required
              value={doctor.designation}
              onChange={(e) => onChange({ ...doctor, designation: e.target.value })}
            />
            <Input
              label="Qualifications Summary"
              placeholder="e.g. BDS, MDS (Endodontics)"
              value={doctor.qualifications_summary}
              onChange={(e) => onChange({ ...doctor, qualifications_summary: e.target.value })}
            />
            <Input
              label="Years of Experience"
              placeholder="e.g. 12+ Years"
              value={doctor.years_of_experience}
              onChange={(e) => onChange({ ...doctor, years_of_experience: e.target.value })}
            />
            <Input
              label="Clinic Name (synced with Clinic Details)"
              required
              placeholder="e.g. Smile Craft Dental Clinic"
              value={clinicName}
              onChange={(e) => onClinicNameChange(e.target.value)}
            />
            <Input
              label="Registration / License No."
              placeholder="Dental Council Registration No."
              value={doctor.registration_number}
              onChange={(e) => onChange({ ...doctor, registration_number: e.target.value })}
            />
            <Input
              label="Portrait Alt Text (Accessibility)"
              value={doctor.portrait_alt}
              onChange={(e) => onChange({ ...doctor, portrait_alt: e.target.value })}
            />
            <div className="sm:col-span-2">
              <Textarea
                label="Hero Introduction"
                rows={3}
                maxLength={600}
                value={doctor.hero_intro}
                onChange={(e) => onChange({ ...doctor, hero_intro: e.target.value })}
                hint="Concise 1–3 sentence introduction beside your overlapping portrait."
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h3 className="font-display text-xl font-medium text-navy-950">About &amp; Care Philosophy</h3>
        <div className="mt-5 space-y-4">
          <Textarea
            label="Professional Biography"
            rows={5}
            value={doctor.about_intro}
            onChange={(e) => onChange({ ...doctor, about_intro: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Textarea
              label="Personal Professional Philosophy"
              rows={3}
              value={doctor.philosophy}
              onChange={(e) => onChange({ ...doctor, philosophy: e.target.value })}
            />
            <Textarea
              label="Approach to Patient Care"
              rows={3}
              value={doctor.patient_care_approach}
              onChange={(e) => onChange({ ...doctor, patient_care_approach: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Specialization Headline"
              value={doctor.specialization_summary}
              onChange={(e) => onChange({ ...doctor, specialization_summary: e.target.value })}
            />
            <Textarea
              label="Professional Interests (one per line)"
              rows={3}
              value={interestsText}
              onChange={(e) =>
                onChange({
                  ...doctor,
                  professional_interests: e.target.value
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h3 className="font-display text-xl font-medium text-navy-950">SEO Metadata</h3>
        <p className="mt-1 text-xs text-navy-500">Controls how the public website appears in Google search results.</p>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Page Title"
            value={doctor.meta_title}
            maxLength={160}
            onChange={(e) => onChange({ ...doctor, meta_title: e.target.value })}
          />
          <Input
            label="Meta Description"
            value={doctor.meta_description}
            maxLength={320}
            onChange={(e) => onChange({ ...doctor, meta_description: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

interface ClinicEditorProps {
  clinic: ClinicDetails;
  onChange: (next: ClinicDetails) => void;
}

export function ClinicDetailsEditor({ clinic, onChange }: ClinicEditorProps) {
  function updateHour(index: number, patch: Partial<OpeningHour>) {
    const next = clinic.opening_hours.map((entry, idx) =>
      idx === index ? { ...entry, ...patch } : entry
    );
    onChange({ ...clinic, opening_hours: next });
  }

  function addHour() {
    onChange({
      ...clinic,
      opening_hours: [...clinic.opening_hours, { day: 'New Day', hours: '10:00 AM – 06:00 PM', closed: false }],
    });
  }

  function removeHour(index: number) {
    onChange({
      ...clinic,
      opening_hours: clinic.opening_hours.filter((_, idx) => idx !== index),
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h3 className="font-display text-xl font-medium text-navy-950">Clinic Location &amp; Contact</h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Clinic Name"
            required
            value={clinic.clinic_name}
            onChange={(e) => onChange({ ...clinic, clinic_name: e.target.value })}
          />
          <Input
            label="Short Tagline"
            value={clinic.tagline}
            onChange={(e) => onChange({ ...clinic, tagline: e.target.value })}
          />
          <Input
            label="Street Address"
            value={clinic.address_line}
            onChange={(e) => onChange({ ...clinic, address_line: e.target.value })}
          />
          <Input
            label="City, State & Postal Code"
            value={clinic.city_state_zip}
            onChange={(e) => onChange({ ...clinic, city_state_zip: e.target.value })}
          />
          <Input
            label="Phone Number"
            placeholder="+91 98765 43210"
            value={clinic.phone}
            onChange={(e) => onChange({ ...clinic, phone: e.target.value })}
          />
          <Input
            label="WhatsApp Number (digits with country code)"
            placeholder="919876543210"
            value={clinic.whatsapp}
            onChange={(e) => onChange({ ...clinic, whatsapp: e.target.value })}
          />
          <Input
            label="Email Address"
            type="email"
            value={clinic.email}
            onChange={(e) => onChange({ ...clinic, email: e.target.value })}
          />
          <Input
            label="Weekly Holidays"
            value={clinic.weekly_holidays}
            onChange={(e) => onChange({ ...clinic, weekly_holidays: e.target.value })}
          />
          <Input
            label="Google Maps Directions Link"
            type="url"
            placeholder="https://maps.google.com/?q=..."
            value={clinic.google_maps_url}
            onChange={(e) => onChange({ ...clinic, google_maps_url: e.target.value })}
          />
          <Input
            label="Google Maps Embed URL (optional)"
            type="url"
            placeholder="https://www.google.com/maps/embed?pb=..."
            value={clinic.map_embed_url}
            onChange={(e) => onChange({ ...clinic, map_embed_url: e.target.value })}
            hint="Only official google.com/maps/embed URLs are rendered for security."
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Appointment Enquiry Disclaimer"
              rows={2}
              value={clinic.appointment_note}
              onChange={(e) => onChange({ ...clinic, appointment_note: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-medium text-navy-950">Opening Hours</h3>
            <p className="text-xs text-navy-500">Shown cleanly inside the Clinic Information card.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={addHour}>
            <Plus className="h-4 w-4" />
            Add Row
          </Button>
        </div>

        <div className="mt-5 space-y-3">
          {clinic.opening_hours.map((entry, idx) => (
            <div
              key={`${entry.day}-${idx}`}
              className="grid grid-cols-1 items-end gap-3 rounded-2xl border border-navy-100 bg-surface p-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <Input
                  label="Days"
                  value={entry.day}
                  onChange={(e) => updateHour(idx, { day: e.target.value })}
                />
              </div>
              <div className="sm:col-span-5">
                <Input
                  label="Hours"
                  value={entry.hours}
                  onChange={(e) => updateHour(idx, { hours: e.target.value })}
                />
              </div>
              <div className="flex items-center justify-between gap-2 pb-1 sm:col-span-3">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700">
                  <input
                    type="checkbox"
                    checked={Boolean(entry.closed)}
                    onChange={(e) => updateHour(idx, { closed: e.target.checked })}
                    className="h-3.5 w-3.5 rounded text-teal-600"
                  />
                  Closed
                </label>
                <button
                  type="button"
                  onClick={() => removeHour(idx)}
                  aria-label="Remove hours row"
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
