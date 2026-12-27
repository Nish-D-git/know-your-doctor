# Security Architecture & Honest Limitations

No internet-connected web application can truthfully be described as "impossible to hack." This document explains the defense-in-depth controls built into **Know Your Doctor** and the remaining operational boundaries you must manage.

## Implemented Security Controls

1. **Server-Side Authentication & Authorization**
   - Uses **Supabase Auth** (modern server-side password hashing, signed JWT sessions, built-in auth endpoint rate limiting).
   - Zero hardcoded passwords, zero fake logins, and zero admin credentials embedded in frontend code.
   - Code-split admin routes prevent public visitors from even downloading dashboard UI bundles.
   - Every database table is protected by **PostgreSQL Row Level Security (RLS)** checking `public.is_admin()` against an active row in `public.admins`.

2. **Strict Draft / Published Isolation**
   - Public visitors (`anon`) can **only** `SELECT` from `public.published_profiles` where `is_current = true`.
   - All working/draft tables (`doctor_profiles`, `education`, `experience`, `specializations`, `achievements`, `clinic_details`, `gallery`, `social_links`, `profile_drafts`) and `admins` are completely inaccessible to anonymous users.
   - Unpublished images are uploaded to the **private** `draft-media` bucket (admin-only signed URLs) and copied to `public-media` only during Publish.
   - Publishing runs atomically inside `public.publish_current_draft()` (single Postgres transaction).

3. **Protection Against Common Web Threats**
   - **SQL Injection**: Parameterized PostgREST/Supabase queries and strict `SECURITY DEFINER` RPCs with fixed `search_path = public`.
   - **XSS**: React auto-escaping everywhere (zero `dangerouslySetInnerHTML`), strict URL protocol allowlists (`http:`, `https:`, `tel:`, `mailto:`, `wa.me`), Google Maps iframe host allowlist (`google.com/maps/embed`), and strict **Content Security Policy (CSP)** in [`public/_headers`](../public/_headers).
   - **Clickjacking & MIME Sniffing**: `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, HSTS, and `Referrer-Policy`.
   - **Malicious Image Uploads**: Strict 4 MB size limit, extension & MIME allowlist (`jpg`, `png`, `webp`), binary magic-number signature verification, and Canvas re-encoding to WebP to strip embedded EXIF/GPS metadata — backed by server-side Supabase Storage bucket MIME/size limits.
   - **Brute-Force Mitigation**: Supabase Auth server-side rate limits plus progressive client-side login cooldown and generic error messages that do not enumerate user emails.
   - **Enquiry Privacy**: Public visitors can only `INSERT` into `appointment_enquiries` (strict SQL `CHECK` constraints, forced `status = 'new'`). Only active authenticated admins can read, update, or delete enquiries.

## Honest Limitations & Recommended Hardening

- **Public Enquiry Form Abuse (Spam)**: Without a paid CAPTCHA or custom edge worker, automated bots could submit junk rows to `appointment_enquiries`. Consider enabling Supabase's free **Cloudflare Turnstile** integration if spam ever appears.
- **No Automated Backups on Supabase Free Tier**: Export periodic JSON/SQL snapshots manually (see [`MAINTENANCE.md`](./MAINTENANCE.md)).
- **Shared Clinic Devices**: Always click **Secure Sign Out** after editing. Use a unique, strong password (10+ characters) and enable Multi-Factor Authentication (TOTP) in Supabase Auth if desired.
- **Route Separation ≠ Security**: Putting the admin panel on `/admin` does not protect it; real security is enforced solely by Supabase Auth tokens and PostgreSQL RLS policies.
- **Browser Storage Sessions**: Supabase JS stores the session JWT in `localStorage` by default for SPA hosting on static CDNs like Cloudflare Pages; our strict CSP mitigates XSS token theft risks.
