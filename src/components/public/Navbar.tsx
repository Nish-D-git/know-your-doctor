import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X, Calendar, Lock } from 'lucide-react';
import { PORTAL_ROUTES } from '@/lib/adminRoute';
import type { ClinicDetails, DoctorProfile, SiteSettings } from '@/types/portfolio';

interface NavbarProps {
  doctor: DoctorProfile;
  clinic: ClinicDetails;
  settings: SiteSettings;
  isPreview?: boolean;
}

export function Navbar({ doctor, clinic, settings, isPreview = false }: NavbarProps) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const v = settings.visibility;
  const visibleNav = [
    v.showAbout && { label: 'About', targetId: 'about' },
    v.showOrthodontistCv && { label: 'Digital CV', targetId: 'orthodontist' },
    v.showSmileGallery && { label: 'Smile Gallery', targetId: 'smile-gallery' },
    v.showTreatments && { label: 'Treatments', targetId: 'treatments' },
    v.showClinic && { label: 'Clinic', targetId: 'clinic' },
    v.showGallery && { label: 'Gallery', targetId: 'gallery' },
  ].filter(Boolean) as { label: string; targetId: string }[];

  const secondaryItems = [
    v.showEducation && { label: 'Education', targetId: 'education' },
    v.showExperience && { label: 'Experience', targetId: 'experience' },
    v.showAchievements && { label: 'Achievements', targetId: 'achievements' },
  ].filter(Boolean) as { label: string; targetId: string }[];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  function scrollToTopClean() {
    setMobileOpen(false);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Keep URL clean without appending #top
    if (window.location.hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }

  function scrollToSectionClean(targetId: string) {
    setMobileOpen(false);
    setMenuOpen(false);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // Keep address bar free of hash fragments like #top or #about
    if (window.location.hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }

  function openPortal() {
    setMenuOpen(false);
    setMobileOpen(false);
    navigate(PORTAL_ROUTES.login);
  }

  const aboutIndex = visibleNav.findIndex((item) => item.targetId === 'about');

  const renderDesktopMenuTrigger = () => (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="More navigation options"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition ${
          menuOpen
            ? 'bg-navy-900 text-teal-300'
            : 'text-navy-700 hover:bg-navy-50 hover:text-navy-950'
        }`}
      >
        <Menu className="h-4 w-4" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-navy-100 bg-white/95 p-1.5 shadow-elevated backdrop-blur-md"
        >
          {secondaryItems.map((item) => (
            <button
              key={item.targetId}
              type="button"
              role="menuitem"
              onClick={() => scrollToSectionClean(item.targetId)}
              className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-semibold text-navy-700 transition hover:bg-surface-muted hover:text-navy-950"
            >
              {item.label}
            </button>
          ))}
          {secondaryItems.length > 0 && <div className="my-1.5 border-t border-navy-100" />}
          <button
            type="button"
            role="menuitem"
            onClick={openPortal}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-navy-600 transition hover:bg-navy-50 hover:text-navy-950"
          >
            <Lock className="h-3.5 w-3.5 text-teal-600" />
            <span>Clinic Portal</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <header
      className={`sticky ${isPreview ? 'top-11' : 'top-0'} z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-navy-100/80 bg-white/90 shadow-sm backdrop-blur-md'
          : 'bg-surface/80 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <button
          type="button"
          onClick={scrollToTopClean}
          className="group flex min-w-0 items-center gap-3 text-left focus:outline-none"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-teal-300 shadow-sm transition group-hover:bg-navy-800">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M11 7.5c-2.6 0-4.7 2.2-4.7 5 0 3.3 1.7 6.5 2.8 10.1.5 1.5 1.3 3.2 2.6 3.2 1.2 0 1.5-1.6 2-3.2.5-1.5 1.1-2.5 2.3-2.5s1.8 1 2.3 2.5c.5 1.6.8 3.2 2 3.2 1.3 0 2.1-1.7 2.6-3.2 1.1-3.6 2.8-6.8 2.8-10.1 0-2.8-2.1-5-4.7-5-1.6 0-2.9.8-5 .8s-3.4-.8-5-.8Z"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-semibold leading-tight text-navy-900">
              {doctor.full_name}
            </p>
            <p className="truncate text-[11px] font-medium uppercase tracking-[0.14em] text-teal-700">
              {clinic.clinic_name || 'Know Your Doctor'}
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {visibleNav.map((item, idx) => (
            <div key={item.targetId} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollToSectionClean(item.targetId)}
                className="rounded-xl px-3 py-2 text-xs font-semibold tracking-wide text-navy-700 transition hover:bg-navy-50 hover:text-navy-950"
              >
                {item.label}
              </button>
              {/* Three-line menu positioned immediately after About */}
              {idx === aboutIndex && renderDesktopMenuTrigger()}
            </div>
          ))}
          {aboutIndex === -1 && renderDesktopMenuTrigger()}
        </nav>

        <div className="flex items-center gap-2">
          {v.showContact && (
            <button
              type="button"
              onClick={() => scrollToSectionClean('contact')}
              className="hidden items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-xs font-semibold text-white shadow-soft transition hover:bg-navy-800 sm:inline-flex"
            >
              <Calendar className="h-3.5 w-3.5 text-teal-300" />
              {settings.navCtaLabel || 'Book Appointment'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200/80 bg-white text-navy-800 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-navy-100 bg-white px-5 pb-5 pt-3 shadow-soft lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {visibleNav.map((item) => (
              <button
                key={item.targetId}
                type="button"
                onClick={() => scrollToSectionClean(item.targetId)}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-navy-800 transition hover:bg-surface-muted"
              >
                {item.label}
              </button>
            ))}
            {secondaryItems.map((item) => (
              <button
                key={item.targetId}
                type="button"
                onClick={() => scrollToSectionClean(item.targetId)}
                className="rounded-xl px-3 py-2 text-left text-sm font-medium text-navy-600 transition hover:bg-surface-muted"
              >
                {item.label}
              </button>
            ))}
            {v.showContact && (
              <button
                type="button"
                onClick={() => scrollToSectionClean('contact')}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white"
              >
                <Calendar className="h-4 w-4 text-teal-300" />
                {settings.heroPrimaryCta || 'Book an Appointment'}
              </button>
            )}
            <div className="mt-3 border-t border-navy-100 pt-2">
              <button
                type="button"
                onClick={openPortal}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-navy-500 transition hover:bg-surface-muted hover:text-navy-900"
              >
                <Lock className="h-3.5 w-3.5 text-teal-600" />
                <span>Clinic Portal</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
