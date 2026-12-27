import type { SiteSettings } from '@/types/portfolio';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandLabel: 'Know Your Doctor',
  navCtaLabel: 'Book Appointment',
  heroPrimaryCta: 'Book an Appointment',
  heroSecondaryCta: 'Explore My Profile',
  heroExperienceLabel: 'Clinical Experience',
  heroClinicLabel: 'Primary Clinic',
  heroTrustTitle: 'Patient-First',
  heroTrustSubtitle: 'Transparent Care',
  heroBadgeFallback: 'Verified Profile',
  quickCvEyebrow: 'Curriculum Vitae',
  quickCvDescription:
    'Qualifications, specializations, clinical experience, awards, and clinic contact details.',
  quickSmileEyebrow: 'Before & After',
  quickSmileTitle: 'Smile Gallery',
  quickSmileDescription: 'Documented orthodontic and restorative cases with comparison sliders.',
  aboutEyebrow: 'About the Doctor',
  aboutHeading: '',
  educationEyebrow: 'Academic Credentials',
  educationHeading: 'Education & Qualifications',
  experienceEyebrow: 'Clinical Journey',
  experienceHeading: 'Professional Experience',
  treatmentsEyebrow: 'Specializations & Treatments',
  treatmentsHeading: 'Thoughtful dental care, planned around you',
  treatmentsSubtitle:
    'Every recommendation follows a careful examination and a plain-language conversation about your options.',
  achievementsEyebrow: 'Recognition & Continuing Education',
  achievementsHeading: 'Achievements & Awards',
  clinicEyebrow: 'Clinic Information',
  galleryEyebrow: 'Clinic & Facilities',
  galleryHeading: 'Gallery',
  galleryPrivacyNote: 'Patient photographs are never published without written consent.',
  smileGalleryEyebrow: 'Clinical Cases',
  smileGalleryHeading: 'Smile Gallery',
  smileGallerySubtitle:
    'Move the slider across any case to compare pre-treatment and post-treatment photographs.',
  smileGalleryPrivacyNote: 'Published with documented consent · No identifying patient details',
  contactEyebrow: 'Contact & Enquiries',
  contactHeading: 'Request an appointment enquiry',
  contactSubtitle:
    'Share your preferred timing and reason for visit. Our clinic desk will follow up directly to confirm availability.',
  footerEyebrow: 'Know Your Doctor',
  footerPoweredBy: 'Know Your Doctor',
  footerCopyright: '',
  visibility: {
    showQuickAccess: true,
    showAbout: true,
    showOrthodontistCv: true,
    showSmileGallery: true,
    showEducation: true,
    showExperience: true,
    showTreatments: true,
    showAchievements: true,
    showClinic: true,
    showGallery: true,
    showContact: true,
  },
};

export function mergeSiteSettings(partial?: Partial<SiteSettings> | null): SiteSettings {
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...(partial ?? {}),
    visibility: {
      ...DEFAULT_SITE_SETTINGS.visibility,
      ...(partial?.visibility ?? {}),
    },
  };
}
