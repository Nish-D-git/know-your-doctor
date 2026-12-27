import { Link } from 'react-router-dom';
import { ArrowUpRight, Shield } from 'lucide-react';
import { safeHttpUrl } from '@/lib/sanitize';
import type { ClinicDetails, DoctorProfile, SiteSettings, SocialLinkItem } from '@/types/portfolio';

interface FooterProps {
  doctor: DoctorProfile;
  clinic: ClinicDetails;
  socialLinks: SocialLinkItem[];
  settings?: SiteSettings;
}

export function Footer({ doctor, clinic, socialLinks, settings }: FooterProps) {
  const year = new Date().getFullYear();
  const v = settings?.visibility;
  const quickLinks = [
    v?.showAbout !== false && ['About', '#about'],
    v?.showOrthodontistCv !== false && ['Digital CV', '#orthodontist'],
    v?.showSmileGallery !== false && ['Smile Gallery', '#smile-gallery'],
    v?.showEducation !== false && ['Education', '#education'],
    v?.showExperience !== false && ['Experience', '#experience'],
    v?.showTreatments !== false && ['Treatments', '#treatments'],
    v?.showAchievements !== false && ['Achievements', '#achievements'],
    v?.showGallery !== false && ['Gallery', '#gallery'],
    v?.showContact !== false && ['Contact', '#contact'],
  ].filter(Boolean) as [string, string][];

  return (
    <footer className="border-t border-navy-900/10 bg-navy-950 text-navy-200">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-300">
              {settings?.footerEyebrow || 'Know Your Doctor'}
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium text-white">
              {doctor.full_name}
            </h2>
            <p className="mt-1 text-sm text-navy-300">{doctor.designation}</p>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-navy-300">
              {clinic.clinic_name} — {clinic.address_line}
              {clinic.city_state_zip ? `, ${clinic.city_state_zip}` : ''}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="text-navy-300 transition hover:text-teal-300">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            {socialLinks.length > 0 && (
              <>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
                  Connect
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {socialLinks.map((link) => {
                    const href = safeHttpUrl(link.url);
                    if (!href) return null;
                    return (
                      <li key={link.id}>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-navy-300 transition hover:text-teal-300"
                        >
                          {link.platform}
                          {link.label && (
                            <span className="text-xs text-navy-400">· {link.label}</span>
                          )}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <div className={socialLinks.length > 0 ? 'mt-6 text-xs' : 'mt-1 text-xs'}>
              <Link
                to="/privacy-policy"
                className="inline-flex items-center gap-1.5 text-navy-300 underline-offset-4 transition hover:text-teal-300 hover:underline"
              >
                <Shield className="h-3.5 w-3.5" />
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-navy-400 sm:flex-row sm:items-center">
          <p>
            {settings?.footerCopyright ||
              `© ${year} ${doctor.full_name} · ${clinic.clinic_name}. All rights reserved.`}
          </p>
          <p>{settings?.footerPoweredBy || 'Powered by Know Your Doctor'}</p>
        </div>
      </div>
    </footer>
  );
}
