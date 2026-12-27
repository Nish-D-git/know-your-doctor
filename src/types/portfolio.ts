export interface OpeningHour {
  day: string;
  hours: string;
  closed?: boolean;
}

export interface DoctorProfile {
  id: string;
  full_name: string;
  designation: string;
  qualifications_summary: string;
  years_of_experience: string;
  registration_number: string;
  hero_intro: string;
  portrait_url: string;
  portrait_storage_path: string;
  portrait_is_draft: boolean;
  portrait_alt: string;
  about_intro: string;
  philosophy: string;
  specialization_summary: string;
  patient_care_approach: string;
  professional_interests: string[];
  meta_title: string;
  meta_description: string;
  is_placeholder: boolean;
  updated_at?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  university: string;
  graduation_year: string;
  certifications: string;
  sort_order: number;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  position: string;
  duration: string;
  location: string;
  responsibilities: string[];
  is_current: boolean;
  sort_order: number;
}

export interface SpecializationItem {
  id: string;
  title: string;
  category: string;
  description: string;
  icon_name: string;
  sort_order: number;
}

export type AchievementCategory =
  | 'Award'
  | 'Certification'
  | 'Conference'
  | 'Workshop'
  | 'Publication'
  | 'Membership'
  | 'Other';

export interface AchievementItem {
  id: string;
  title: string;
  category: AchievementCategory;
  issuer: string;
  year: string;
  description: string;
  sort_order: number;
}

export interface ClinicDetails {
  id?: string;
  clinic_name: string;
  tagline: string;
  address_line: string;
  city_state_zip: string;
  phone: string;
  whatsapp: string;
  email: string;
  google_maps_url: string;
  map_embed_url: string;
  opening_hours: OpeningHour[];
  weekly_holidays: string;
  appointment_note: string;
}

export type GalleryCategory = 'Clinic' | 'Doctor' | 'Equipment' | 'Facilities' | 'Other';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  image_url: string;
  storage_path: string;
  is_draft_asset: boolean;
  consent_confirmed: boolean;
  sort_order: number;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
  sort_order: number;
}

export interface OrthodontistCvSection {
  enabled: boolean;
  heading: string;
  subtitle: string;
  orthodontic_focus: string;
  clinical_highlights: string[];
  languages_spoken: string[];
  memberships_summary: string;
}

export type SmileCaseCategory =
  | 'Orthodontics'
  | 'Clear Aligners'
  | 'Smile Designing'
  | 'Teeth Whitening'
  | 'Cosmetic Dentistry'
  | 'Dental Implants'
  | 'Restorative'
  | 'Other';

export interface SmileCaseExtraPhoto {
  id: string;
  url: string;
  storage_path: string;
  is_draft: boolean;
  caption: string;
}

export interface SmileCaseItem {
  id: string;
  title: string;
  treatment_type: string;
  category: SmileCaseCategory;
  duration: string;
  description: string;
  case_details: string;
  before_image_url: string;
  before_storage_path: string;
  before_is_draft: boolean;
  after_image_url: string;
  after_storage_path: string;
  after_is_draft: boolean;
  additional_images: SmileCaseExtraPhoto[];
  status: 'draft' | 'published';
  consent_confirmed: boolean;
  sort_order: number;
  published_at?: string | null;
  updated_at?: string | null;
}

export interface SiteVisibilitySettings {
  showQuickAccess: boolean;
  showAbout: boolean;
  showOrthodontistCv: boolean;
  showSmileGallery: boolean;
  showEducation: boolean;
  showExperience: boolean;
  showTreatments: boolean;
  showAchievements: boolean;
  showClinic: boolean;
  showGallery: boolean;
  showContact: boolean;
}

export interface SiteSettings {
  // Brand & Hero
  brandLabel: string;
  navCtaLabel: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroExperienceLabel: string;
  heroClinicLabel: string;
  heroTrustTitle: string;
  heroTrustSubtitle: string;
  heroBadgeFallback: string;
  // Quick Access Hub
  quickCvEyebrow: string;
  quickCvDescription: string;
  quickSmileEyebrow: string;
  quickSmileTitle: string;
  quickSmileDescription: string;
  // Section Headings
  aboutEyebrow: string;
  aboutHeading: string;
  educationEyebrow: string;
  educationHeading: string;
  experienceEyebrow: string;
  experienceHeading: string;
  treatmentsEyebrow: string;
  treatmentsHeading: string;
  treatmentsSubtitle: string;
  achievementsEyebrow: string;
  achievementsHeading: string;
  clinicEyebrow: string;
  galleryEyebrow: string;
  galleryHeading: string;
  galleryPrivacyNote: string;
  smileGalleryEyebrow: string;
  smileGalleryHeading: string;
  smileGallerySubtitle: string;
  smileGalleryPrivacyNote: string;
  contactEyebrow: string;
  contactHeading: string;
  contactSubtitle: string;
  // Footer
  footerEyebrow: string;
  footerPoweredBy: string;
  footerCopyright: string;
  // Visibility toggles
  visibility: SiteVisibilitySettings;
}

export interface PortfolioSnapshot {
  doctor: DoctorProfile;
  clinic: ClinicDetails;
  education: EducationItem[];
  experience: ExperienceItem[];
  specializations: SpecializationItem[];
  achievements: AchievementItem[];
  gallery: GalleryItem[];
  socialLinks: SocialLinkItem[];
  orthodontistCv?: OrthodontistCvSection;
  siteSettings?: SiteSettings;
}

export interface PublishedRecord {
  id: string;
  profile_id: string;
  version_number: number;
  snapshot: PortfolioSnapshot;
  publish_note: string;
  is_current: boolean;
  published_at: string;
}

export interface DraftMetadata {
  hasUnpublishedChanges: boolean;
  lastSavedNote: string;
  draftUpdatedAt: string | null;
  lastPublishedAt: string | null;
  publishedVersion: number | null;
  isPublished: boolean;
}

export interface AdminRecord {
  id: string;
  user_id: string;
  email: string;
  username?: string | null;
  display_name: string;
  role: 'owner' | 'admin';
  is_active: boolean;
}

export interface AppointmentEnquiryInput {
  patient_name: string;
  phone: string;
  email: string;
  preferred_date: string;
  preferred_time: string;
  treatment_interest: string;
  message: string;
}

export interface AppointmentEnquiryRecord extends AppointmentEnquiryInput {
  id: string;
  status: 'new' | 'contacted' | 'archived';
  created_at: string;
}
