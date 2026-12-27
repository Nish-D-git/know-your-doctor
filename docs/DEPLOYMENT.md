# Free-Forever 3-Tier Deployment Guide — Know Your Doctor

This project uses a real, free-forever **3-tier architecture** — no paid APIs, no paid servers, and no credit card required:

| Tier | Service | Role | Free Quota |
| --- | --- | --- | --- |
| **1. Presentation Tier (Frontend)** | **Cloudflare Pages** *(recommended)* or **GitHub Pages** | Serves the responsive React website, Digital CV, Smile Gallery slider & QR Studio over HTTPS | Cloudflare: unlimited static bandwidth, 500 builds/mo, security headers. GitHub Pages: public repo, 100 GB soft limit |
| **2. Application & Auth Tier** | **Supabase Auth + PostgreSQL RPCs** | Server-side password hashing, rate limiting, JWT sessions, atomic `publish_current_draft()` & `discard_current_draft()` | 50,000 MAUs |
| **3. Data & Storage Tier** | **Supabase PostgreSQL + Storage** | Row Level Security (RLS), private `draft-media` bucket, public `public-media` bucket, private `appointment_enquiries` inbox | 500 MB database, 1 GB storage, 10 GB egress/mo (*pauses after 7 days of inactivity; manual restore*) |

> **Why GitHub alone isn't a 3-tier backend:** GitHub only hosts **code** and static **frontend files** (GitHub Pages). It has no authentication server, no private database, and no safe way for a browser to write patient enquiries without exposing a GitHub secret token. Pairing GitHub Pages (or Cloudflare Pages) with **Supabase Free Tier** gives you a genuine, secure 3-tier web app for **\$0/month**.

---

## Step 1: Set Up Tier 2 & 3 — Supabase (One Single Paste!)

1. Create a free project at [supabase.com](https://supabase.com/dashboard/sign-up).
2. Open **SQL Editor → New Query**.
3. Copy the **entire** contents of [`supabase/SETUP_ALL_IN_ONE.sql`](../supabase/SETUP_ALL_IN_ONE.sql) and click **Run** once.
   - Creates all tables, `orthodontist_cv`, `smile_cases` (with consent check constraint), `appointment_enquiries` (INSERT-only for public), RLS policies, storage buckets, atomic publish/discard RPCs, and initial placeholder data.
4. Create the doctor's real login:
   - Go to **Authentication → Users → Add User → Create new user**.
   - Enter email + strong password (10+ characters).
   - Under **Authentication → Sign In / Providers**, turn **OFF** *Allow new users to sign up*.
   - Copy the new user's **UUID**.
5. Run in **SQL Editor**:
   ```sql
   INSERT INTO public.admins (user_id, email, display_name, role)
   VALUES ('PASTE-AUTH-USER-UUID-HERE', 'doctor@clinic.com', 'Dr. Full Name', 'owner');
   ```
6. Copy from **Project Settings → API**:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **`anon` / public key** *(NEVER share or expose the `service_role` key!)*

---

## Step 2: Push Your Code to GitHub

Create a new repository on [github.com](https://github.com) (e.g. `know-your-doctor`, or `YOUR-USERNAME.github.io` for a root URL), then run:

```bash
cd /run/media/nishant-d/Data/knowYourDoctor
git init
git add .
git status   # Confirm .env*, server/data/, and server/uploads/ are NOT staged
git commit -m "Know Your Doctor — 3-tier platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## Step 3A: Deploy Tier 1 on **GitHub Pages** (Auto-Deploy Included!)

A ready-to-use workflow is already included at [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) (automatically handles subpath `base` and `404.html` SPA routing).

1. In your GitHub repo, go to **Settings → Secrets and variables → Actions → Secrets → New repository secret**:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase `anon` key
2. *(Optional)* Under **Variables**, add:
   - `VITE_PUBLIC_SITE_URL` = `https://YOUR_USERNAME.github.io/YOUR_REPO/` (or `https://YOUR_USERNAME.github.io/` for a root repo)
3. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Push any commit (or go to **Actions → Deploy Know Your Doctor to GitHub Pages → Run workflow**).
5. Your permanent live website URL appears under **Settings → Pages**.

> **Security note on GitHub Pages:** GitHub Pages ignores `public/_headers` (so CSP / `X-Frame-Options` / `X-Robots-Tag` headers are not sent). For strict HTTP security headers and unlimited bandwidth, use **Step 3B (Cloudflare Pages)** below.

---

## Step 3B: Deploy Tier 1 on **Cloudflare Pages** (Recommended for Real Clinics)

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select your GitHub repository.
3. Build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Environment variables (Production):
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase `anon` key
   - `VITE_PUBLIC_SITE_URL` = your permanent `https://your-project.pages.dev/` URL
5. Click **Save and Deploy**.

Cloudflare Pages automatically applies HTTPS, SPA routing (`public/_redirects`), and strict HTTP security headers (`public/_headers`).

---

## Step 4: Final Checklist Before Printing QR Codes

1. Log in at `<your-live-url>/admin/login` with your Supabase admin email & password.
2. Replace all placeholder info, Digital CV entries, and Smile Gallery sample diagrams.
3. Uncheck **Show “Sample Placeholder” badge** in **Doctor Profile**.
4. Test submitting the **Contact → Appointment Enquiry** form on your phone and verify it appears privately in **Admin → Enquiries** (plus test the optional **Send Copy via WhatsApp** button).
5. Open **Admin → QR Code & Print**, verify your permanent public URL (never `/admin`), and download your **SVG** (banners/standees) or **PNG 1200px** (visiting cards).
