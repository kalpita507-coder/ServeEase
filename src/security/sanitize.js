// ── Input sanitization ───────────────────────────────────────────────────────
// Every user-supplied string is sanitized BEFORE it is stored or rendered.
// React already escapes text nodes (XSS-safe by default); this layer adds
// defence-in-depth: tag stripping, control-char removal, length caps, and
// allow-list formatting for emails/phones so malicious payloads never persist.

const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;

/** Strip markup/control chars, collapse whitespace, trim, and cap length. */
export function sanitizeText(input, maxLength = 500) {
  if (input == null) return '';
  return String(input)
    .replace(CONTROL_CHARS, ' ')
    .replace(/<[^>]*>/g, '') // removes any tag-like sequences
    .replace(/[<>"`]/g, '') // any stragglers
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export const sanitizeName = (v) => sanitizeText(v, 60);
export const sanitizeSearch = (v) => sanitizeText(v, 80);
export const sanitizeNotes = (v) => sanitizeText(v, 500);
export const sanitizeReview = (v) => sanitizeText(v, 500);
export const sanitizeComplaintSubject = (v) => sanitizeText(v, 120);
export const sanitizeComplaintDetail = (v) => sanitizeText(v, 1000);
export const sanitizeServiceTitle = (v) => sanitizeText(v, 80);
export const sanitizeServiceDesc = (v) => sanitizeText(v, 300);
export const sanitizeCategoryName = (v) => sanitizeText(v, 40);

/** Emails: trimmed, lower-cased. Validity is checked separately via isValidEmail. */
export function sanitizeEmail(input) {
  if (input == null) return '';
  return String(input).replace(CONTROL_CHARS, '').replace(/\s+/g, '').trim().toLowerCase().slice(0, 254);
}

export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || '');

/** Phones: keep digits plus a leading + and common separators only. */
export function sanitizePhone(input) {
  if (input == null) return '';
  const raw = String(input).replace(CONTROL_CHARS, ' ').trim();
  const cleaned = raw.replace(/[^\d+\s()-]/g, '').slice(0, 20);
  return cleaned;
}

export const isValidPhone = (v) => (v || '').replace(/\D/g, '').length >= 10;

/** Number coercion with bounds — never trust form values as numbers. */
export function sanitizePrice(input) {
  const n = Math.round(Number(input));
  if (!Number.isFinite(n)) return 0;
  return Math.min(Math.max(n, 0), 10_000_000);
}

/** For interpolation into non-React contexts (email templates, exports). */
export function escapeHtml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
