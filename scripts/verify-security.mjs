// ── Functional security checks (run with: npm run security:verify) ──────────
// Exercises the actual security modules: sanitization, password hashing
// (against the seeded demo digests), rate limiting, authorization rules,
// session creation, and API-client path validation.

import { SEED_CREDENTIALS } from '../src/data.js';
import {
  sanitizeText, sanitizeEmail, sanitizePhone, escapeHtml, isValidEmail,
} from '../src/security/sanitize.js';
import { hashPassword, verifyPassword, passwordPolicyError, generateSalt } from '../src/security/passwords.js';
import { recordLoginFailure, loginLockRemainingMs, clearLoginFailures } from '../src/security/rateLimit.js';
import { canMutateBookingStatus, canReview, canApproveProviders } from '../src/security/authz.js';
import { createSession } from '../src/security/session.js';
import { apiFetch } from '../src/security/api.js';

let passed = 0; let failed = 0;
const t = async (name, fn) => {
  try {
    const ok = await fn();
    if (ok) { passed += 1; console.log(`PASS  ${name}`); }
    else { failed += 1; console.log(`FAIL  ${name}`); }
  } catch (err) {
    failed += 1; console.log(`FAIL  ${name}  (${err.message})`);
  }
};

await t('sanitizeText strips tags/markup', () =>
  sanitizeText('<script>alert(1)</script> Hello <b>world</b>') === 'alert(1) Hello world');
await t('escapeHtml escapes all five HTML chars', () =>
  escapeHtml(`<a href="x">&'`) === '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
await t('sanitizeEmail lowercases + trims, isValidEmail gates format', () =>
  sanitizeEmail('  USER@Example.COM ') === 'user@example.com' && isValidEmail('user@example.com') && !isValidEmail('nope'));
await t('sanitizePhone keeps only phone characters', () =>
  sanitizePhone('+91 98765-43210<script>') === '+91 98765-43210');

for (const cred of SEED_CREDENTIALS) {
  await t(`seeded demo hash verifies for ${cred.email}`, async () =>
    (await hashPassword('demo1234', cred.salt)) === cred.hash
    && (await verifyPassword('demo1234', cred.salt, cred.hash))
    && !(await verifyPassword('wrong-pass', cred.salt, cred.hash)));
}
await t('salts are unique per call', () => generateSalt() !== generateSalt());
await t('password policy: 8+ chars with letter+number', () =>
  passwordPolicyError('short1') !== '' && passwordPolicyError('longpassword') !== ''
  && passwordPolicyError('12345678') !== '' && passwordPolicyError('demo1234') === '');

await t('login lockout triggers after 5 failures', () => {
  const email = 'lockout-test@serveease.test';
  clearLoginFailures(email);
  for (let i = 0; i < 5; i += 1) recordLoginFailure(email);
  const locked = loginLockRemainingMs(email) > 0;
  clearLoginFailures(email);
  return locked && loginLockRemainingMs(email) === 0;
});

const booking = { id: 'BK-T', customerId: 'c@x.com', providerId: 'p1', status: 'Requested' };
const accepted = { ...booking, status: 'Accepted' };
await t('provider can accept OWN requested booking', () =>
  canMutateBookingStatus({ email: 'p@x.com', role: 'provider', providerId: 'p1' }, booking, 'Accepted'));
await t('provider CANNOT mutate another provider\'s booking', () =>
  !canMutateBookingStatus({ email: 'p@x.com', role: 'provider', providerId: 'p2' }, booking, 'Accepted'));
await t('customer can cancel OWN accepted booking, cannot accept it', () =>
  canMutateBookingStatus({ email: 'c@x.com', role: 'customer' }, accepted, 'Cancelled')
  && !canMutateBookingStatus({ email: 'c@x.com', role: 'customer' }, accepted, 'Accepted'));
await t('customer cannot cancel SOMEONE ELSE\'s booking', () =>
  !canMutateBookingStatus({ email: 'intruder@x.com', role: 'customer' }, accepted, 'Cancelled'));
await t('admin cannot mutate booking lifecycle', () =>
  !canMutateBookingStatus({ email: 'a@x.com', role: 'admin' }, booking, 'Accepted'));
await t('invalid transition (Requested→Completed) is denied for everyone', () =>
  !canMutateBookingStatus({ email: 'p@x.com', role: 'provider', providerId: 'p1' }, booking, 'Completed'));
await t('reviews: only owning customer, completed, once', () =>
  canReview({ email: 'c@x.com', role: 'customer' }, { ...booking, status: 'Completed' }, [])
  && !canReview({ email: 'c@x.com', role: 'customer' }, { ...booking, status: 'Completed' }, [{ bookingId: 'BK-T' }])
  && !canReview({ email: 'other@x.com', role: 'customer' }, { ...booking, status: 'Completed' }, []));
await t('provider approval is admin-only', () =>
  canApproveProviders({ role: 'admin' }) && !canApproveProviders({ role: 'provider', providerId: 'p1' }));

await t('session creation returns a 64-hex token', async () => {
  const { token } = await createSession({ name: 'Test', email: 't@x.com', role: 'customer' });
  return /^[0-9a-f]{64}$/.test(token);
});
await t('apiFetch rejects non-relative (external) paths', async () => {
  try { await apiFetch('https://evil.example/steal'); return false; }
  catch (err) { return /relative path/.test(err.message); }
});

console.log(`\n${passed} passed, ${failed} failed.`);
process.exit(failed ? 1 : 0);
