// ── Client-side rate limiting ────────────────────────────────────────────────
// Sliding-window limiter persisted in localStorage. Used for login lockouts
// and mutation throttling (bookings, reviews, complaints). The real backend
// must enforce the same limits server-side — client limits are UX/blast-radius
// control only and can be bypassed by a determined attacker with devtools.

const memoryStore = new Map();

function readHits(key) {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(`se_rl_${key}`);
      return raw ? JSON.parse(raw) : [];
    }
  } catch { /* storage unavailable — fall through to memory */ }
  return memoryStore.get(key) || [];
}

function writeHits(key, hits) {
  memoryStore.set(key, hits);
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(`se_rl_${key}`, JSON.stringify(hits));
  } catch { /* ignore quota/private-mode errors */ }
}

const prune = (hits, windowMs, now = Date.now()) => hits.filter((t) => now - t < windowMs);

/**
 * Check whether an action is still allowed.
 * @returns {{ allowed: boolean, remaining: number, retryAfterMs: number }}
 */
export function checkRateLimit(key, { limit = 5, windowMs = 15 * 60 * 1000 } = {}) {
  const now = Date.now();
  const hits = prune(readHits(key), windowMs, now);
  writeHits(key, hits);
  if (hits.length >= limit) {
    return { allowed: false, remaining: 0, retryAfterMs: Math.max(0, hits[0] + windowMs - now) };
  }
  return { allowed: true, remaining: limit - hits.length, retryAfterMs: 0 };
}

/** Record one hit. Returns the post-record check result. */
export function recordHit(key, opts) {
  const result = checkRateLimit(key, opts);
  if (result.allowed) {
    const hits = [...readHits(key), Date.now()];
    writeHits(key, hits);
  }
  return checkRateLimit(key, opts);
}

export function resetRateLimit(key) {
  memoryStore.delete(key);
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(`se_rl_${key}`); } catch { /* ignore */ }
}

// ── Login lockout: 5 failed attempts → 15 minute lock, per email ────────────
const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const loginKey = (email) => `login:${String(email || '').toLowerCase()}`;

export function loginLockRemainingMs(email) {
  const { allowed, retryAfterMs } = checkRateLimit(loginKey(email), { limit: LOGIN_LIMIT, windowMs: LOGIN_WINDOW_MS });
  return allowed ? 0 : retryAfterMs;
}

export function recordLoginFailure(email) {
  return recordHit(loginKey(email), { limit: LOGIN_LIMIT, windowMs: LOGIN_WINDOW_MS });
}

export function clearLoginFailures(email) {
  resetRateLimit(loginKey(email));
}

/** Generic mutation throttle: bookings/reviews/complaints 20 per hour, per user+action. */
export function mutationAllowed(userEmail, action) {
  return checkRateLimit(`mut:${action}:${userEmail || 'anon'}`, { limit: 20, windowMs: 60 * 60 * 1000 }).allowed;
}
export function recordMutation(userEmail, action) {
  recordHit(`mut:${action}:${userEmail || 'anon'}`, { limit: 20, windowMs: 60 * 60 * 1000 });
}

export const formatWait = (ms) => {
  const mins = Math.ceil(ms / 60000);
  return mins <= 1 ? 'about a minute' : `${mins} minutes`;
};
