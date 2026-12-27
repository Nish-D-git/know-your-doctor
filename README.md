# Know Your Doctor

A premium, free-forever dentist portfolio website paired with a secure, database-backed **Admin Dashboard** featuring a real **Draft → Private Preview → Atomic Publish** workflow.

## Key Features

- **Public Portfolio (`/`)**: Minimalist healthcare aesthetic (white/off-white, deep navy, subtle teal accents), overlapping editorial portrait hero, responsive sections (About, Education, Experience, Specializations & Treatments, Achievements, Clinic Info with Call/WhatsApp/Directions, Consent-aware Gallery, Contact & Appointment Enquiry form, Footer).
- **Protected Admin Dashboard (`/admin`)**: Real Supabase Auth login, server-side RLS authorization, full CRUD editors for all profile sections, private draft image uploads (magic-byte verified & EXIF-stripped WebP), appointment enquiry inbox, account settings, and local SVG/PNG printable QR code generator.
- **Atomic Draft/Publish Workflow**: Changes save exclusively to private working tables and private `draft-media` storage. Visitors only ever read the single current snapshot in `public.published_profiles`. Publishing swaps versions inside one atomic PostgreSQL transaction.
- **100% Free-Tier Stack**: React + Vite + TypeScript + Tailwind CSS + Framer Motion on **Cloudflare Pages Free Tier**, backed by **Supabase Free Tier** (PostgreSQL + Auth + Storage + RLS).

## Documentation

- [Deployment Guide (Free Forever Setup)](./docs/DEPLOYMENT.md)
- [Security Architecture & Honest Limitations](./docs/SECURITY.md)
- [Maintenance, Pausing & Backups](./docs/MAINTENANCE.md)

## Quick Start

```bash
npm install
cp .env.example .env.local
# Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local
npm run dev
```
