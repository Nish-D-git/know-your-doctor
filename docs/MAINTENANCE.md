# Maintenance & Operations Guide

## 1. Handling Supabase Free-Tier Inactivity Pausing

Supabase Free Tier pauses projects after **7 days** of low database activity.

- **If your site stops loading live data**: Log into your Supabase Dashboard and click **Restore / Unpause** on the project. All data and images remain intact.
- **Prevention**: Normal visitor traffic keeps the database active. For low-traffic clinics, you can also check your Supabase dashboard weekly or set up a simple free uptime monitor or GitHub Actions scheduled workflow that performs a legitimate public read of `/published_profiles` once every few days.

## 2. Free Manual Backups

Because the Supabase Free Tier does not include automated daily backups:

1. **Monthly Database Export**: Use Supabase Dashboard → **Database → Tables** to export CSV backups of your key tables, or run `pg_dump` locally using your direct Postgres connection string (keep backup files offline and out of Git!).
2. **Published History**: Every time you click **Publish**, `public.published_profiles` retains the previous snapshot version automatically inside PostgreSQL.

## 3. Managing Storage Within 1 GB Free Limit

- The uploader automatically resizes and re-encodes images to **WebP**, typically reducing multi-megabyte photos to ~100–300 KB.
- Periodically delete unused draft files in **Supabase → Storage → `draft-media`** after publishing updates so you stay well below the 1 GB quota.

## 4. Rotating Admin Password or Email

- Go to **Admin Dashboard → Admin Settings** to update your password or email address (email changes require clicking the verification link sent by Supabase).
- Never share the admin login over unencrypted chat messages.

## 5. QR Code Best Practices

- Generate and print your final QR code **only after** confirming your permanent Cloudflare Pages URL.
- Use the **SVG** download for large clinic banners/standees (infinite resolution) and **PNG (1200px)** for business cards and flyers.
- Always test scanning the printed QR code on both Android and iPhone cameras before ordering bulk prints.
- Never point a printed QR code to `/admin` or `/admin/login`.
