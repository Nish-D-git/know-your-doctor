import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Download,
  Printer,
  ExternalLink,
  ShieldCheck,
  QrCode as QrIcon,
  FileBadge2,
  Images,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { env } from '@/lib/env';
import { isForbiddenQrPath } from '@/lib/adminRoute';
import { safeHttpUrl } from '@/lib/sanitize';

type CardFormat = 'standee' | 'visiting-card';

export function QrCodeManager({
  doctorName,
  clinicName,
}: {
  doctorName: string;
  clinicName: string;
}) {
  const defaultUrl =
    env.publicSiteUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}`
      : '');

  const [publicUrl, setPublicUrl] = useState(defaultUrl);
  const [format, setFormat] = useState<CardFormat>('standee');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [pngDataUrl, setPngDataUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = publicUrl.trim();
    if (!trimmed) {
      setSvgMarkup('');
      setPngDataUrl('');
      setValidationError(null);
      return;
    }

    const safe = safeHttpUrl(trimmed);
    if (!safe) {
      setSvgMarkup('');
      setPngDataUrl('');
      setValidationError('Enter a valid public https:// or http:// URL.');
      return;
    }

    // Security guard: NEVER allow QR codes pointing to the private clinic portal
    if (isForbiddenQrPath(safe)) {
      setSvgMarkup('');
      setPngDataUrl('');
      setValidationError('QR codes must point to the permanent public website URL, never the private portal.');
      return;
    }

    setValidationError(null);
    let active = true;

    Promise.all([
      QRCode.toString(safe, {
        type: 'svg',
        margin: 2,
        width: 320,
        errorCorrectionLevel: 'H',
        color: { dark: '#0a182b', light: '#ffffff' },
      }),
      QRCode.toDataURL(safe, {
        margin: 3,
        width: 1200,
        errorCorrectionLevel: 'H',
        color: { dark: '#0a182b', light: '#ffffff' },
      }),
    ])
      .then(([svg, png]) => {
        if (!active) return;
        setSvgMarkup(svg);
        setPngDataUrl(png);
      })
      .catch(() => {
        if (!active) return;
        setValidationError('Could not generate QR code for this URL.');
      });

    return () => {
      active = false;
    };
  }, [publicUrl]);

  function downloadFile(content: string, filename: string, isDataUrl = false) {
    const a = document.createElement('a');
    if (isDataUrl) {
      a.href = content;
    } else {
      const blob = new Blob([content], { type: 'image/svg+xml;charset=utf-8' });
      a.href = URL.createObjectURL(blob);
    }
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (!isDataUrl) {
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="no-print rounded-3xl border border-navy-100 bg-white p-6 shadow-soft lg:col-span-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
          <QrIcon className="h-4 w-4" />
          Static QR Code &amp; Print Studio
        </div>
        <h3 className="mt-2 font-display text-xl font-medium text-navy-950">
          One permanent QR for visiting cards &amp; clinic prints
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-navy-600">
          Every time you update your CV, treatments, or Smile Gallery cases and click{' '}
          <strong>Publish</strong>, your public website URL stays <strong>exactly the same</strong>.
          You never need to reprint visiting cards or standees.
        </p>

        <div className="mt-5">
          <Input
            label="Permanent Public Website URL"
            type="url"
            placeholder="https://know-your-doctor.pages.dev/"
            value={publicUrl}
            onChange={(e) => setPublicUrl(e.target.value)}
            error={validationError ?? undefined}
            hint="Use your final deployed https:// URL before bulk printing visiting cards."
          />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold text-navy-700">Print Card Layout</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFormat('standee')}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                format === 'standee'
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-navy-200 bg-surface text-navy-700'
              }`}
            >
              Clinic Standee
            </button>
            <button
              type="button"
              onClick={() => setFormat('visiting-card')}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                format === 'visiting-card'
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-navy-200 bg-surface text-navy-700'
              }`}
            >
              Visiting Card Back
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-2xl bg-teal-50/70 p-3.5 text-xs text-teal-900">
          <p className="flex items-start gap-2">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
            <span>
              <strong>Portal Lock:</strong> Private portal URLs are blocked so
              patients never reach your sign-in screen.
            </span>
          </p>
          <p className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
            <span>
              <strong>Level H Error Correction:</strong> Scans reliably even on small visiting cards
              and glossy flyers.
            </span>
          </p>
        </div>

        {pngDataUrl && !validationError && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => downloadFile(pngDataUrl, 'know-your-doctor-qr.png', true)}
            >
              <Download className="h-4 w-4" />
              PNG (1200px)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadFile(svgMarkup, 'know-your-doctor-qr.svg', false)}
            >
              <Download className="h-4 w-4" />
              SVG (Print Vector)
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print Card
            </Button>
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-navy-600 hover:bg-navy-50"
            >
              Open <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Printable Preview Card */}
      <div className="flex items-center justify-center rounded-3xl border border-navy-100 bg-surface p-6 sm:p-10 lg:col-span-7">
        {pngDataUrl && !validationError ? (
          format === 'standee' ? (
            <div className="w-full max-w-sm rounded-[2rem] border border-navy-100 bg-white p-7 text-center shadow-elevated">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-teal-700">
                Know Your Doctor
              </p>
              <h4 className="mt-1.5 font-display text-2xl font-medium text-navy-950">
                {doctorName}
              </h4>
              <p className="text-xs font-medium text-navy-500">{clinicName}</p>

              <div className="mx-auto my-5 w-52 rounded-2xl border border-navy-100 bg-white p-2.5 shadow-sm">
                <img src={pngDataUrl} alt={`QR code for ${doctorName}`} className="h-full w-full" />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-left">
                <div className="rounded-xl bg-surface p-2.5">
                  <FileBadge2 className="h-4 w-4 text-teal-600" />
                  <p className="mt-1 text-[10px] font-bold text-navy-900">1. Digital CV</p>
                  <p className="text-[9px] text-navy-500">Know Your Orthodontist</p>
                </div>
                <div className="rounded-xl bg-surface p-2.5">
                  <Images className="h-4 w-4 text-teal-600" />
                  <p className="mt-1 text-[10px] font-bold text-navy-900">2. Smile Gallery</p>
                  <p className="text-[9px] text-navy-500">Before &amp; After Cases</p>
                </div>
              </div>
              <p className="mt-4 text-[10px] font-medium text-navy-400">
                Scan with your phone camera · Always up to date
              </p>
            </div>
          ) : (
            /* Horizontal Visiting Card Back Preview (approx 3.5 × 2 ratio on tablet+, stacked on narrow phones) */
            <div className="grid w-full max-w-lg grid-cols-1 items-center gap-5 overflow-hidden rounded-3xl border border-navy-200 bg-navy-950 p-6 text-white shadow-elevated sm:aspect-[1.75/1] sm:grid-cols-12">
              <div className="flex flex-col justify-between sm:col-span-7">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-teal-300">
                    Know Your Doctor
                  </p>
                  <h4 className="mt-1 font-display text-xl font-medium text-white sm:text-2xl">
                    {doctorName}
                  </h4>
                  <p className="text-xs text-navy-200">{clinicName}</p>
                </div>

                <ul className="mt-4 space-y-1.5 text-[11px] text-navy-100">
                  <li className="flex items-center gap-1.5">
                    <FileBadge2 className="h-3.5 w-3.5 text-teal-300" />
                    Know Your Orthodontist (Digital CV)
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Images className="h-3.5 w-3.5 text-teal-300" />
                    Smile Gallery (Before &amp; After)
                  </li>
                </ul>
              </div>

              <div className="flex flex-col items-center sm:col-span-5">
                <div className="w-32 rounded-2xl bg-white p-2 sm:w-36">
                  <img src={pngDataUrl} alt={`Visiting card QR for ${doctorName}`} className="h-full w-full" />
                </div>
                <p className="mt-2 text-center text-[9px] font-semibold uppercase tracking-[0.14em] text-teal-200">
                  Scan to Explore
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="max-w-xs text-center text-sm text-navy-500">
            <QrIcon className="mx-auto h-12 w-12 text-navy-200" />
            <p className="mt-3 font-medium text-navy-700">Enter your public website URL</p>
            <p className="mt-1 text-xs">
              Generate print-ready PNG &amp; SVG visiting card and standee layouts right in your
              browser (zero external APIs).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
