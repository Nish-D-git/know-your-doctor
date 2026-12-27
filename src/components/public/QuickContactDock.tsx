import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone, MessageCircle, Navigation, Calendar, ArrowUp } from 'lucide-react';
import { safeHttpUrl, safePhoneHref, safeWhatsAppHref } from '@/lib/sanitize';
import type { ClinicDetails, DoctorProfile } from '@/types/portfolio';

interface QuickContactDockProps {
  clinic: ClinicDetails;
  doctor: DoctorProfile;
  showContact?: boolean;
}

/**
 * Appears smoothly once a visitor scrolls past the hero.
 * Gives one-tap Call, WhatsApp, Directions, and Enquiry access on phones & laptops.
 *
 * Uses a flex wrapper for horizontal centering so Framer Motion's `y` transform
 * never overrides Tailwind's `-translate-x-1/2` centering on mobile.
 */
export function QuickContactDock({
  clinic,
  doctor,
  showContact = true,
}: QuickContactDockProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const callHref = safePhoneHref(clinic.phone);
  const waHref = safeWhatsAppHref(clinic.whatsapp, doctor.full_name);
  const mapsHref = safeHttpUrl(clinic.google_maps_url);

  if (!callHref && !waHref && !mapsHref && !showContact) return null;

  function scrollToContact() {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <AnimatePresence>
      {visible && (
        <div
          className="no-print dock-safe-bottom pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 sm:bottom-6 sm:px-6"
          aria-label="Quick clinic contact actions"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-1 rounded-full border border-navy-200/80 bg-navy-950/95 p-1.5 text-white shadow-elevated backdrop-blur-md sm:w-auto sm:max-w-none sm:gap-1.5"
          >
            {callHref && (
              <a
                href={callHref}
                className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-[11px] font-semibold text-white transition hover:bg-white/10 active:scale-95 sm:flex-none sm:px-4 sm:text-xs"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                <span>Call</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-teal-600 px-3 py-2.5 text-[11px] font-semibold text-white transition hover:bg-teal-500 active:scale-95 sm:flex-none sm:px-4 sm:text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>
            )}
            {mapsHref && (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-navy-100 transition hover:bg-white/10 sm:inline-flex"
              >
                <Navigation className="h-3.5 w-3.5 text-teal-300" />
                <span>Map</span>
              </a>
            )}
            {showContact && (
              <button
                type="button"
                onClick={scrollToContact}
                className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2.5 text-[11px] font-semibold text-navy-950 transition hover:bg-teal-50 active:scale-95 sm:flex-none sm:px-4 sm:text-xs"
              >
                <Calendar className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                <span>Enquire</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Scroll back to top"
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy-200 transition hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
