/**
 * Strict URL and contact-link sanitizers to prevent javascript:, data:, or
 * unexpected embed origins from rendering in anchor tags or iframes.
 */
export function safeHttpUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Allow relative local static paths (e.g. /images/placeholder-doctor.png)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function resolveBaseAsset(path: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (!path.startsWith('/')) return path;
  if (path.startsWith('/api/')) return path;
  if (!base || base === '') return path;
  if (path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}

export function safeImageUrl(raw: string | undefined | null): string {
  const safe = safeHttpUrl(raw);
  if (safe) {
    return safe.startsWith('/') ? resolveBaseAsset(safe) : safe;
  }
  return resolveBaseAsset('/images/placeholder-doctor.jpg');
}

export function safePhoneHref(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^+\d]/g, '');
  if (cleaned.length < 6) return null;
  return `tel:${cleaned}`;
}

export function safeWhatsAppHref(raw: string | undefined | null, doctorName?: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const message = doctorName
    ? `Hello, I would like to enquire about an appointment with ${doctorName}.`
    : 'Hello, I would like to enquire about a dental appointment.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildEnquiryWhatsAppHref(
  rawPhone: string | undefined | null,
  details: {
    doctorName?: string;
    patientName: string;
    phone: string;
    preferredDate?: string;
    preferredTime?: string;
    treatment?: string;
    message?: string;
  }
): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const lines = [
    `Hello${details.doctorName ? `, I would like to enquire about an appointment with ${details.doctorName}` : ''}.`,
    `Name: ${details.patientName}`,
    `Phone: ${details.phone}`,
  ];
  if (details.treatment) lines.push(`Treatment: ${details.treatment}`);
  if (details.preferredDate) lines.push(`Preferred Date: ${details.preferredDate}`);
  if (details.preferredTime) lines.push(`Preferred Time: ${details.preferredTime}`);
  if (details.message) lines.push(`Note: ${details.message}`);
  lines.push('(Submitted via Know Your Doctor — pending clinic confirmation)');
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function safeMailtoHref(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return `mailto:${trimmed}`;
}

const ALLOWED_MAP_EMBED_HOSTS = ['www.google.com', 'maps.google.com', 'google.com'];

export function safeMapEmbedUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (
      parsed.protocol === 'https:' &&
      ALLOWED_MAP_EMBED_HOSTS.includes(parsed.hostname.toLowerCase()) &&
      parsed.pathname.toLowerCase().includes('/maps/embed')
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatReadableDate(iso: string | null | undefined): string {
  if (!iso) return 'Not yet published';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
