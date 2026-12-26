// ── Password hashing (frontend demo store) ───────────────────────────────────
// Passwords are hashed with a per-user random salt via Web Crypto SHA-256 and
// only the digest is persisted — plaintext passwords are never stored.
//
// PRODUCTION NOTE: client-side hashing is a stop-gap. The real backend must
// re-hash with bcrypt or argon2id server-side (e.g. POST /auth/register) and
// issue a short-lived JWT. SHA-256 here only protects the demo credential
// store at rest in localStorage; it is NOT a substitute for server hashing.

/** SHA-256 hex digest of a string using Web Crypto (secure contexts). */
export async function sha256Hex(input) {
  const data = new TextEncoder().encode(String(input));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Cryptographically random per-user salt (16 bytes, hex). */
export function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** hash = SHA-256(`${salt}:${password}`) — salt first, never password-only. */
export function hashPassword(password, salt) {
  return sha256Hex(`${salt}:${password}`);
}

/** Constant-time-ish string comparison for digests (no early exit). */
export function safeEqual(a, b) {
  const sa = String(a); const sb = String(b);
  let diff = sa.length ^ sb.length;
  const len = Math.max(sa.length, sb.length);
  for (let i = 0; i < len; i += 1) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export async function verifyPassword(password, salt, expectedHash) {
  if (!password || !salt || !expectedHash) return false;
  const actual = await hashPassword(password, salt);
  return safeEqual(actual, expectedHash);
}

/** Password policy for new accounts. Returns an error message or ''. */
export function passwordPolicyError(password) {
  if (!password || password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[a-zA-Z]/.test(password)) return 'Password must contain at least one letter.';
  if (!/\d/.test(password)) return 'Password must contain at least one number.';
  return '';
}

/** Random session/API token material (32 bytes hex) via Web Crypto. */
export function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}
