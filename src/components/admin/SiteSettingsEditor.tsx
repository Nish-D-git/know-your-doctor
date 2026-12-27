import { RotateCcw, SlidersHorizontal, Eye } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from '@/data/defaultSiteSettings';
import type { SiteSettings, SiteVisibilitySettings } from '@/types/portfolio';

const VISIBILITY_TOGGLES: { key: keyof SiteVisibilitySettings; label: string }[] = [
  { key: 'showQuickAccess', label: 'Option 1 & 2 Quick Access Cards' },
  { key: 'showAbout', label: 'About the Doctor' },
  { key: 'showOrthodontistCv', label: 'Know Your Orthodontist (Digital CV)' },
  { key: 'showSmileGallery', label: 'Smile Gallery (Before & After)' },
  { key: 'showEducation', label: 'Education & Qualifications' },
  { key: 'showExperience', label: 'Professional Experience' },
  { key: 'showTreatments', label: 'Specializations & Treatments' },
  { key: 'showAchievements', label: 'Achievements & Awards' },
  { key: 'showClinic', label: 'Clinic Information & Hours' },
  { key: 'showGallery', label: 'Clinic & Facilities Gallery' },
  { key: 'showContact', label: 'Contact & Appointment Enquiry Form' },
];

export function SiteSettingsEditor({
  value,
  onChange,
}: {
  value?: SiteSettings;
  onChange: (next: SiteSettings) => void;
}) {
  const s = mergeSiteSettings(value);

  const set = <K extends keyof SiteSettings>(key: K, nextValue: SiteSettings[K]) => {
    onChange({ ...s, [key]: nextValue });
  };

  const toggle = (key: keyof SiteVisibilitySettings) => {
    onChange({
      ...s,
      visibility: { ...s.visibility, [key]: !s.visibility[key] },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
            <SlidersHorizontal className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-xl font-medium text-navy-950">
              Site Text, Labels &amp; Section Visibility
            </h3>
            <p className="text-xs text-navy-500">
              Customize every heading, button label, trust metric, footer line, and choose which
              sections appear on your public website.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange(structuredClone(DEFAULT_SITE_SETTINGS))}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Labels to Default
        </Button>
      </div>

      {/* Section Visibility Toggles */}
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
          <Eye className="h-4 w-4" /> Show or Hide Website Sections
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {VISIBILITY_TOGGLES.map(({ key, label }) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-navy-100 bg-surface px-4 py-3 text-xs font-semibold text-navy-800 transition hover:border-teal-300"
            >
              <input
                type="checkbox"
                checked={s.visibility[key]}
                onChange={() => toggle(key)}
                className="h-4 w-4 rounded text-teal-600 focus:ring-teal-500"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Brand, Navbar & Hero Labels */}
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h4 className="font-display text-lg font-medium text-navy-950">Brand, Header &amp; Hero</h4>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            label="Top Brand Pill Label"
            value={s.brandLabel}
            onChange={(e) => set('brandLabel', e.target.value)}
          />
          <Input
            label="Header Button Text"
            value={s.navCtaLabel}
            onChange={(e) => set('navCtaLabel', e.target.value)}
          />
          <Input
            label="Portrait Badge Fallback"
            value={s.heroBadgeFallback}
            onChange={(e) => set('heroBadgeFallback', e.target.value)}
          />
          <Input
            label="Hero Primary Button"
            value={s.heroPrimaryCta}
            onChange={(e) => set('heroPrimaryCta', e.target.value)}
          />
          <Input
            label="Hero Secondary Button"
            value={s.heroSecondaryCta}
            onChange={(e) => set('heroSecondaryCta', e.target.value)}
          />
          <Input
            label="Experience Stat Label"
            value={s.heroExperienceLabel}
            onChange={(e) => set('heroExperienceLabel', e.target.value)}
          />
          <Input
            label="Clinic Stat Label"
            value={s.heroClinicLabel}
            onChange={(e) => set('heroClinicLabel', e.target.value)}
          />
          <Input
            label="3rd Trust Badge Title"
            value={s.heroTrustTitle}
            onChange={(e) => set('heroTrustTitle', e.target.value)}
          />
          <Input
            label="3rd Trust Badge Subtitle"
            value={s.heroTrustSubtitle}
            onChange={(e) => set('heroTrustSubtitle', e.target.value)}
          />
        </div>
      </div>

      {/* Quick Access Option 1 & 2 Cards */}
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h4 className="font-display text-lg font-medium text-navy-950">
          Quick-Access Cards (Option 1 &amp; Option 2)
        </h4>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Option 1 Small Label"
            value={s.quickCvEyebrow}
            onChange={(e) => set('quickCvEyebrow', e.target.value)}
          />
          <Input
            label="Option 2 Small Label"
            value={s.quickSmileEyebrow}
            onChange={(e) => set('quickSmileEyebrow', e.target.value)}
          />
          <Textarea
            label="Option 1 Description"
            rows={2}
            value={s.quickCvDescription}
            onChange={(e) => set('quickCvDescription', e.target.value)}
          />
          <div className="space-y-3">
            <Input
              label="Option 2 Card Heading"
              value={s.quickSmileTitle}
              onChange={(e) => set('quickSmileTitle', e.target.value)}
            />
            <Textarea
              label="Option 2 Description"
              rows={2}
              value={s.quickSmileDescription}
              onChange={(e) => set('quickSmileDescription', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* All Section Headings & Subtitles */}
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h4 className="font-display text-lg font-medium text-navy-950">
          Section Headings &amp; Notices
        </h4>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="About Small Label"
            value={s.aboutEyebrow}
            onChange={(e) => set('aboutEyebrow', e.target.value)}
          />
          <Input
            label="About Heading (blank = auto doctor name)"
            value={s.aboutHeading}
            onChange={(e) => set('aboutHeading', e.target.value)}
          />
          <Input
            label="Education Small Label"
            value={s.educationEyebrow}
            onChange={(e) => set('educationEyebrow', e.target.value)}
          />
          <Input
            label="Education Heading"
            value={s.educationHeading}
            onChange={(e) => set('educationHeading', e.target.value)}
          />
          <Input
            label="Experience Small Label"
            value={s.experienceEyebrow}
            onChange={(e) => set('experienceEyebrow', e.target.value)}
          />
          <Input
            label="Experience Heading"
            value={s.experienceHeading}
            onChange={(e) => set('experienceHeading', e.target.value)}
          />
          <Input
            label="Treatments Small Label"
            value={s.treatmentsEyebrow}
            onChange={(e) => set('treatmentsEyebrow', e.target.value)}
          />
          <Input
            label="Treatments Heading"
            value={s.treatmentsHeading}
            onChange={(e) => set('treatmentsHeading', e.target.value)}
          />
          <div className="sm:col-span-2">
            <Input
              label="Treatments Subtitle"
              value={s.treatmentsSubtitle}
              onChange={(e) => set('treatmentsSubtitle', e.target.value)}
            />
          </div>
          <Input
            label="Smile Gallery Small Label"
            value={s.smileGalleryEyebrow}
            onChange={(e) => set('smileGalleryEyebrow', e.target.value)}
          />
          <Input
            label="Smile Gallery Heading"
            value={s.smileGalleryHeading}
            onChange={(e) => set('smileGalleryHeading', e.target.value)}
          />
          <Input
            label="Smile Gallery Subtitle"
            value={s.smileGallerySubtitle}
            onChange={(e) => set('smileGallerySubtitle', e.target.value)}
          />
          <Input
            label="Smile Gallery Consent Badge"
            value={s.smileGalleryPrivacyNote}
            onChange={(e) => set('smileGalleryPrivacyNote', e.target.value)}
          />
          <Input
            label="Achievements Small Label"
            value={s.achievementsEyebrow}
            onChange={(e) => set('achievementsEyebrow', e.target.value)}
          />
          <Input
            label="Achievements Heading"
            value={s.achievementsHeading}
            onChange={(e) => set('achievementsHeading', e.target.value)}
          />
          <Input
            label="Clinic Info Small Label"
            value={s.clinicEyebrow}
            onChange={(e) => set('clinicEyebrow', e.target.value)}
          />
          <Input
            label="Gallery Small Label"
            value={s.galleryEyebrow}
            onChange={(e) => set('galleryEyebrow', e.target.value)}
          />
          <Input
            label="Gallery Heading"
            value={s.galleryHeading}
            onChange={(e) => set('galleryHeading', e.target.value)}
          />
          <Input
            label="Gallery Consent Note"
            value={s.galleryPrivacyNote}
            onChange={(e) => set('galleryPrivacyNote', e.target.value)}
          />
          <Input
            label="Contact Small Label"
            value={s.contactEyebrow}
            onChange={(e) => set('contactEyebrow', e.target.value)}
          />
          <Input
            label="Contact Heading"
            value={s.contactHeading}
            onChange={(e) => set('contactHeading', e.target.value)}
          />
          <div className="sm:col-span-2">
            <Input
              label="Contact Subtitle"
              value={s.contactSubtitle}
              onChange={(e) => set('contactSubtitle', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Footer & Credits */}
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <h4 className="font-display text-lg font-medium text-navy-950">Footer &amp; Credits</h4>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Footer Brand Label"
            value={s.footerEyebrow}
            onChange={(e) => set('footerEyebrow', e.target.value)}
          />
          <Input
            label="Footer Credit Line"
            value={s.footerPoweredBy}
            onChange={(e) => set('footerPoweredBy', e.target.value)}
          />
          <Input
            label="Custom Copyright Text (blank = auto)"
            placeholder="© 2026 Dr. Name · Clinic. All rights reserved."
            value={s.footerCopyright}
            onChange={(e) => set('footerCopyright', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
