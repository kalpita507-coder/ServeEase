# ServeEase — Security Policy & Integration Map

This frontend has no backend yet, so every control below is implemented as far as a
browser app can enforce it, and the server-side counterpart is specified for the
Node/Express phase. **Never treat client-side checks as a substitute for server
enforcement** — the backend must re-validate everything (hashed passwords, JWT auth,
role/ownership checks, rate limits, parameterized queries).

Run the checks any time:

```bash
npm run security:audit    # 23 static checks (headers, secrets, XSS sinks, deps…)
npm run security:verify   # 20 functional tests against the real security modules
npm audit                 # dependency vulnerabilities (currently 0)
```

## Your checklist, item by item

| # | Item | Where / how |
|---|---|---|
| 1 | `/hide-api-key` | No keys exist in this repo. Secrets must never use the `VITE_` prefix (Vite ships them to browsers). Audit scans for key patterns. |
| 2 | `/check-env-variables` | `src/config.js` is the single env reader; `.env.example` documents the rules; API base URL is validated (`validateApiBaseUrl`). |
| 3 | `/protect-admin-routes` | Dashboard guard + `canAccessDashboard`; admin mutations re-check role in the handler (`canApproveProviders`, `canManageUsers`, …). Backend: admin-only middleware on `/admin/*`. |
| 4 | `/add-authentication` | Salted-hash login with generic errors (no user enumeration), dummy-verify for unknown emails, 8h expiring sessions (`src/security/session.js`). Backend: bcrypt/argon2id + short-lived JWT. |
| 5 | `/check-user-access` | Ownership checks on every mutation (`ownsBooking`, `canMutateBookingStatus`, `canEditProviderProfile`): you can only cancel your own bookings, act on your own provider profile, review your own completed job. |
| 6 | `/sanitize-forms` | `src/security/sanitize.js` applied centrally in `App.jsx` handlers + `maxLength` caps on forms: tags/control chars stripped, emails/phones normalized, prices bounded. |
| 7 | `/protect-against-xss` | No `dangerouslySetInnerHTML`/`eval` anywhere (audited); React text escaping + sanitization; CSP (below). |
| 8 | `/add-rate-limits` | `src/security/rateLimit.js`: login lockout (5 fails → 15 min), mutation throttle (20/hour/user/action). Backend: express-rate-limit per IP+user. |
| 9 | `/secure-api-endpoints` | `src/security/api.js`: relative-path-only, bearer token injection, 10s timeout, normalized errors, `credentials: same-origin`. Ready to replace the local store. |
| 10 | `/check-core-settings` | `vite.config.js`: `sourcemap: false`, local-only dev bind, `strictPort`, no console in prod. |
| 11 | `/add-security-headers` | CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS — in `vite.config.js` (dev/preview), `vercel.json`, `public/_headers`, plus a CSP `<meta>` in `index.html`. |
| 12 | `/turn-off-debug-mode` | `config.debug` is opt-in, dev-only; prod build strips `console.*`/`debugger` via esbuild `drop`. |
| 13 | `/update-dependencies` | Updated to latest: React 19.3.1, Vite 8.4.6, plugin-react 6.4.0. `npm audit` = **0 vulnerabilities** (was 2). |
| 14 | `/remove-unused-packages` | `npm prune` run; only 4 packages remain and all are imported (audit verifies). |
| 15 | `/check-exposed-files` | No `.env`, keys, or certs in the tree (audited); `dist/` and `node_modules/` git-ignored. |
| 16 | `/secure-database` | No DB in the frontend. Backend rules: `DATABASE_URL` server-env only, parameterized queries (no string concatenation), least-privilege DB user, encrypted backups. |
| 17 | `/hash-passwords` | Per-user random salt + SHA-256 via Web Crypto (`src/security/passwords.js`); only digests persist. **Backend must use bcrypt/argon2id** — client SHA-256 is a demo stop-gap, not production hashing. |
| 18 | `/check-git-for-secrets` | Working tree scanned by `security:audit` (no `.git` yet). Before publishing: `git init`, then run [gitleaks](https://github.com/gitleaks/gitleaks) `gitleaks detect` on history. |
| 19 | `/run-security-audit` | `npm run security:audit` → **23/23 PASS**; `npm run security:verify` → **20/20 PASS**; `npm audit` → 0 vulns. |
| 20 | `/make-no-mistakes` | Every change above is covered by the two scripts + a production build; failures exit non-zero so CI can gate merges. |

## Defaults & secrets

- Copy `.env.example` → `.env` only if you need overrides. `.env` is git-ignored.
- Demo accounts (`customer@demo.com` etc., password `demo1234`) are **public evaluation
  credentials** whose salted hashes live in `src/data.js` by design. They must be removed
  (real user store + server hashing) before any production deployment.
- Registered accounts store `{email, salt, hash, name, role}` only — never the password.

## Backend hardening checklist (for the API phase)

1. Hash passwords with argon2id/bcrypt (cost ≥ 12); verify server-side; issue 15-min JWT access + rotating refresh token (httpOnly cookie preferred).
2. Auth middleware → role middleware → ownership check on every route; admin routes admin-only.
3. Rate-limit login (e.g. 5/15 min/IP+account) and mutations; return generic 401s.
4. Validate/sanitize every body with a schema (zod/joi) using the same rules as `src/security/sanitize.js`.
5. Parameterized queries only; transactions for booking acceptance + slot-conflict check (unique partial index on provider+date+slot where status accepted).
6. Security headers at the server/CDN (same values as `vercel.json`); CORS allow-list your frontend origin only.
7. Secrets only in server env/secret manager; rotate on suspicion; run `gitleaks` + `npm audit` in CI.
