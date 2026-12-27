import type { PortfolioSnapshot, SmileCaseItem } from '@/types/portfolio';

/**
 * Clearly marked placeholder content used ONLY as initial fallback when the
 * Supabase backend has not yet been connected or populated.
 * No fabricated real-world qualifications, awards, or patient testimonials.
 */
export const PLACEHOLDER_PORTFOLIO: PortfolioSnapshot = {
  doctor: {
    id: 'placeholder-profile',
    full_name: 'Dr. [Doctor Name]',
    designation: 'Dentist / Dental Surgeon',
    qualifications_summary: '[BDS / MDS — Placeholder]',
    years_of_experience: '[X]+ Years',
    registration_number: '[Dental Council Reg. No. Placeholder]',
    hero_intro:
      'Calm, transparent, evidence-based dental care tailored to your comfort and long-term oral health.',
    portrait_url: '/images/placeholder-doctor.jpg',
    portrait_storage_path: '',
    portrait_is_draft: false,
    portrait_alt: 'Placeholder portrait of a dental surgeon in clinical attire',
    about_intro:
      'Dr. [Doctor Name] practices at [Clinic Name] with a focus on unhurried consultations, clear explanations, and conservative treatment planning. [Replace this placeholder biography with the doctor’s verified clinical background.]',
    philosophy:
      'Clear explanations, gentle clinical technique, and preventive-first dentistry help patients make confident decisions about their long-term oral health.',
    specialization_summary: 'General, Restorative & Preventive Dentistry (Placeholder)',
    patient_care_approach:
      'Every consultation begins with listening carefully to your concerns, explaining available options clearly without pressure, and tailoring treatment comfort to your individual needs.',
    professional_interests: [
      'Preventive Dentistry (Placeholder)',
      'Minimally Invasive Restorations (Placeholder)',
      'Patient Education (Placeholder)',
      'Digital Dental Planning (Placeholder)',
    ],
    meta_title: 'Dr. [Doctor Name] — Know Your Doctor | Dentist Portfolio',
    meta_description:
      'Learn about Dr. [Doctor Name], explore qualifications, dental treatments, clinic hours, and contact information at [Clinic Name].',
    is_placeholder: true,
  },
  clinic: {
    clinic_name: '[Clinic Name]',
    tagline: 'Calm, patient-focused dental care (Placeholder)',
    address_line: '[Clinic Street Address, Building / Floor Placeholder]',
    city_state_zip: '[City, State, Postal Code]',
    phone: '+91 00000 00000',
    whatsapp: '910000000000',
    email: 'clinic@example.com',
    google_maps_url: 'https://maps.google.com/?q=dental+clinic',
    map_embed_url: '',
    opening_hours: [
      { day: 'Monday – Friday', hours: '09:30 AM – 01:30 PM, 04:00 PM – 08:00 PM', closed: false },
      { day: 'Saturday', hours: '09:30 AM – 02:00 PM', closed: false },
      { day: 'Sunday', hours: 'Closed', closed: true },
    ],
    weekly_holidays: 'Sunday (Placeholder)',
    appointment_note:
      'Submitting an appointment enquiry does not confirm an appointment. Our clinic team will contact you to confirm availability.',
  },
  education: [
    {
      id: 'edu-1',
      degree: '[Degree Placeholder, e.g. BDS]',
      institution: '[Dental College Name Placeholder]',
      university: '[University Name Placeholder]',
      graduation_year: '[Year]',
      certifications: '[Optional Additional Certification Placeholder]',
      sort_order: 1,
    },
    {
      id: 'edu-2',
      degree: '[Postgraduate / Fellowship Placeholder]',
      institution: '[Institution Name Placeholder]',
      university: '[University / Awarding Body Placeholder]',
      graduation_year: '[Year]',
      certifications: '[Optional Focus Area or Honors Placeholder]',
      sort_order: 2,
    },
  ],
  experience: [
    {
      id: 'exp-1',
      organization: '[Clinic Name]',
      position: 'Principal Dentist / Dental Surgeon (Placeholder)',
      duration: '[Start Year] – Present',
      location: '[City Placeholder]',
      responsibilities: [
        'Comprehensive oral examinations and individualized treatment planning (Placeholder)',
        'Preventive oral health education and follow-up care (Placeholder)',
        'Clinical sterilization protocols and quality assurance (Placeholder)',
      ],
      is_current: true,
      sort_order: 1,
    },
    {
      id: 'exp-2',
      organization: '[Previous Clinic / Hospital Placeholder]',
      position: 'Associate Dental Surgeon (Placeholder)',
      duration: '[Start Year] – [End Year]',
      location: '[City Placeholder]',
      responsibilities: [
        'Routine restorative and endodontic care (Placeholder)',
        'Multidisciplinary consultation and patient comfort support (Placeholder)',
      ],
      is_current: false,
      sort_order: 2,
    },
  ],
  specializations: [
    {
      id: 'spec-1',
      title: 'General Dentistry',
      category: 'Core Care',
      description:
        'Routine check-ups, digital diagnostics, gentle cleanings, and conservative fillings focused on lasting oral health.',
      icon_name: 'Stethoscope',
      sort_order: 1,
    },
    {
      id: 'spec-2',
      title: 'Root Canal Treatment',
      category: 'Endodontics',
      description:
        'Precision-guided treatment designed to save natural teeth while keeping every visit calm and comfortable.',
      icon_name: 'ShieldCheck',
      sort_order: 2,
    },
    {
      id: 'spec-3',
      title: 'Dental Implants',
      category: 'Restorative',
      description:
        'Long-term tooth-replacement options thoughtfully planned for bite harmony, function, and natural appearance.',
      icon_name: 'Layers',
      sort_order: 3,
    },
    {
      id: 'spec-4',
      title: 'Cosmetic Dentistry',
      category: 'Aesthetics',
      description:
        'Conservative aesthetic enhancements that respect healthy natural tooth structure and balanced proportions.',
      icon_name: 'Sparkles',
      sort_order: 4,
    },
    {
      id: 'spec-5',
      title: 'Teeth Whitening',
      category: 'Aesthetics',
      description:
        'Dentist-supervised brightening options aiming for safe, gradual, and natural-looking shade improvement.',
      icon_name: 'Sun',
      sort_order: 5,
    },
    {
      id: 'spec-6',
      title: 'Orthodontics',
      category: 'Alignment',
      description:
        'Personalized alignment consultations exploring modern braces and clear aligner suitability.',
      icon_name: 'AlignCenter',
      sort_order: 6,
    },
    {
      id: 'spec-7',
      title: 'Smile Designing',
      category: 'Aesthetics',
      description:
        'Carefully planned aesthetic consultations aligning facial harmony, shade, and healthy bite function.',
      icon_name: 'Smile',
      sort_order: 7,
    },
    {
      id: 'spec-8',
      title: 'Preventive Dental Care',
      category: 'Prevention',
      description:
        'Early screenings, oral hygiene coaching, fluoride care, and sealants to protect teeth proactively.',
      icon_name: 'HeartPulse',
      sort_order: 8,
    },
  ],
  achievements: [
    {
      id: 'ach-1',
      title: '[Sample Professional Award Placeholder]',
      category: 'Award',
      issuer: '[Issuing Organization Placeholder]',
      year: '[Year]',
      description: '[Add a brief description of verified recognition or clinical honor.]',
      sort_order: 1,
    },
    {
      id: 'ach-2',
      title: '[Sample Workshop / Certification Placeholder]',
      category: 'Certification',
      issuer: '[Training Institute Placeholder]',
      year: '[Year]',
      description: 'Add continuing dental education workshops, conferences, or publications.',
      sort_order: 2,
    },
    {
      id: 'ach-3',
      title: '[Sample Dental Association Membership]',
      category: 'Membership',
      issuer: '[Association Name Placeholder]',
      year: '[Year]',
      description: 'List active memberships in recognized dental societies or councils.',
      sort_order: 3,
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Modern Treatment Suite (Placeholder)',
      category: 'Equipment',
      caption:
        'Illustrative clinic operatory photograph (placeholder).',
      image_url: '/images/placeholder-suite.jpg',
      storage_path: '',
      is_draft_asset: false,
      consent_confirmed: true,
      sort_order: 1,
    },
    {
      id: 'gal-2',
      title: 'Calm Reception Lounge (Placeholder)',
      category: 'Clinic',
      caption:
        'Representative placeholder image of a welcoming waiting lounge. Patient photos are never shown without consent.',
      image_url: '/images/placeholder-lounge.jpg',
      storage_path: '',
      is_draft_asset: false,
      consent_confirmed: true,
      sort_order: 2,
    },
  ],
  socialLinks: [
    {
      id: 'soc-1',
      platform: 'LinkedIn',
      label: 'Professional Profile (Placeholder)',
      url: 'https://linkedin.com',
      sort_order: 1,
    },
    {
      id: 'soc-2',
      platform: 'Instagram',
      label: 'Clinic Updates (Placeholder)',
      url: 'https://instagram.com',
      sort_order: 2,
    },
  ],
  orthodontistCv: {
    enabled: true,
    heading: 'Know Your Orthodontist',
    subtitle: 'Interactive Digital Curriculum Vitae — Qualifications, Specializations & Credentials',
    orthodontic_focus:
      '[Describe the doctor’s specific clinical focus in orthodontics, dentofacial orthopedics, or restorative dentistry.]',
    clinical_highlights: [
      'Digital diagnostics & individualized treatment planning (Placeholder)',
      'Conservative, patient-centered orthodontic & restorative care (Placeholder)',
      'Strict sterilization, safety & evidence-based protocols (Placeholder)',
    ],
    languages_spoken: ['English (Placeholder)'],
    memberships_summary: '[Add active memberships in recognized dental and orthodontic associations.]',
  },
};

export const PLACEHOLDER_SMILE_CASES: SmileCaseItem[] = [
  {
    id: 'sample-case-1',
    title: 'Sample Orthodontic Alignment Case (Placeholder)',
    treatment_type: 'Fixed Orthodontic / Clear Aligner Therapy (Placeholder)',
    category: 'Orthodontics',
    duration: '[X] Months (Placeholder)',
    description:
      'Illustrative educational diagram demonstrating the interactive comparison view (not a real patient photograph).',
    case_details:
      'Use this space to explain clinical objectives, biomechanics, retention strategy, and expected visit cadence without including any patient-identifying details.',
    before_image_url: '/images/smile-before-placeholder.svg',
    before_storage_path: '',
    before_is_draft: false,
    after_image_url: '/images/smile-after-placeholder.svg',
    after_storage_path: '',
    after_is_draft: false,
    additional_images: [],
    status: 'published',
    consent_confirmed: true,
    sort_order: 1,
    published_at: null,
    updated_at: null,
  },
];
