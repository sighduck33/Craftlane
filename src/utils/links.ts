/**
 * URL and contact link helpers with safety validation.
 * Blocks unsafe schemes (javascript:, data:, vbscript:) on all dynamic href/src values.
 */

export function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Allow relative asset paths served from the same origin (e.g. /assets/...)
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

/**
 * Strips non-digit characters and builds a valid wa.me enquiry URL.
 * Returns null if no valid phone number is configured so broken links are never rendered.
 */
export function buildWhatsAppUrl(phoneNumber?: string | null, prefillMessage?: string): string | null {
  if (!phoneNumber) return null;
  const digits = phoneNumber.replace(/[^\d]/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return null;
  }
  const base = `https://wa.me/${digits}`;
  if (!prefillMessage?.trim()) return base;
  return `${base}?text=${encodeURIComponent(prefillMessage.trim())}`;
}

export function normalizeInstagramUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Support simple @handle or full https URL
  if (trimmed.startsWith('@') && /^@[a-zA-Z0-9._]{1,30}$/.test(trimmed)) {
    return `https://instagram.com/${trimmed.slice(1)}`;
  }

  const safe = sanitizeHttpUrl(trimmed);
  if (!safe) return null;

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();
    if (host === 'instagram.com' || host === 'www.instagram.com') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatMailtoUrl(email?: string | null, subject?: string): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  const base = `mailto:${encodeURIComponent(trimmed)}`;
  if (!subject?.trim()) return base;
  return `${base}?subject=${encodeURIComponent(subject.trim())}`;
}
