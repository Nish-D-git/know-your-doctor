import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) => {
      if (!value) return true;
      if (value.startsWith('/') && !value.startsWith('//')) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid http(s) URL.' }
  );

export const appointmentEnquirySchema = z.object({
  patient_name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(140, 'Name is too long.'),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid contact number.')
    .max(40, 'Contact number is too long.')
    .regex(/^[+\d\s()-]+$/, 'Phone number contains invalid characters.'),
  email: z
    .string()
    .trim()
    .max(254)
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.'),
  preferred_date: z.string().trim().max(40),
  preferred_time: z.string().trim().max(60),
  treatment_interest: z.string().trim().max(160),
  message: z.string().trim().max(1500, 'Please keep your message under 1,500 characters.'),
});

export const loginSchema = z.object({
  username: z.string().trim().min(2, 'Please enter your username or email.').max(254),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(200),
});

export const doctorProfileSchema = z.object({
  full_name: z.string().trim().min(2, 'Doctor name is required.').max(140),
  designation: z.string().trim().min(2, 'Designation is required.').max(140),
  qualifications_summary: z.string().trim().max(240),
  years_of_experience: z.string().trim().max(60),
  registration_number: z.string().trim().max(100),
  hero_intro: z.string().trim().max(600),
  portrait_url: optionalHttpUrl,
  portrait_alt: z.string().trim().max(240),
  about_intro: z.string().trim().max(2500),
  philosophy: z.string().trim().max(1800),
  specialization_summary: z.string().trim().max(600),
  patient_care_approach: z.string().trim().max(1800),
  meta_title: z.string().trim().max(160),
  meta_description: z.string().trim().max(320),
});

export const clinicDetailsSchema = z.object({
  clinic_name: z.string().trim().min(2, 'Clinic name is required.').max(200),
  tagline: z.string().trim().max(240),
  address_line: z.string().trim().max(400),
  city_state_zip: z.string().trim().max(200),
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(40),
  email: z
    .string()
    .trim()
    .max(254)
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid clinic email.'),
  google_maps_url: optionalHttpUrl,
  map_embed_url: optionalHttpUrl,
  weekly_holidays: z.string().trim().max(200),
  appointment_note: z.string().trim().max(500),
});

export const socialLinkUrlSchema = optionalHttpUrl;

export const passwordChangeSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, 'Use at least 6 characters (10+ recommended).')
      .max(200),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });
