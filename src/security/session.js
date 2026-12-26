// ── Session management (frontend demo) ───────────────────────────────────────
// On login we mint a random token, persist only its SHA-256 digest plus an
// expiry (8h), and keep the raw token in memory only. Expired or malformed
// sessions are destroyed on load.
//
// PRODUCTION NOTE: anything stored in localStorage can be forged by the user
// running the browser. The backend must issue and verify a signed JWT (or
// httpOnly cookie) on every request — this module mirrors that contract so
// swapping in real tokens later is a drop-in change.

import { randomToken, sha256Hex } from './passwords.js';
import { isValidEmail } from './sanitize.js';

const SESSION_KEY = 'se_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const ROLES = ['customer', 'provider', 'admin'];

let memoryToken = null;

export async function createSession(user) {
  const token = randomToken();
  memoryToken = token;
  const now = Date.now();
  const record = {
    tokenHash: await sha256Hex(token),
    user: { name: user.name, email: user.email, role: user.role, providerId: user.providerId || undefined },
    issuedAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(record)); } catch { /* private mode */ }
  return { user: record.user, token };
}

function shapeIsValid(record) {
  return Boolean(record && record.user && isValidEmail(record.user.email) && ROLES.includes(record.user.role)
    && typeof record.expiresAt === 'number' && typeof record.tokenHash === 'string' && record.tokenHash.length >= 32);
}

/** Returns the signed-in user, or null (clearing expired/tampered records). */
export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const record = JSON.parse(raw);
    if (!shapeIsValid(record) || Date.now() > record.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return record.user;
  } catch {
    return null;
  }
}

export function clearSession() {
  memoryToken = null;
  try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

export function getAccessToken() {
  return memoryToken;
}

export const sessionExpiresAt = () => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw).expiresAt : null;
  } catch { return null; }
};
