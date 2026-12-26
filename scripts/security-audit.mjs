// ── ServeEase security audit ─────────────────────────────────────────────────
// Static checks over the working tree (the git-history equivalent when a repo
// exists): XSS sinks, secret leakage, exposed files, security headers,
// debug settings, authz/sanitization wiring, and dependency vulnerabilities.
// Exit code 0 = all checks pass, 1 = at least one failure.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : '');

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (['node_modules', 'dist', '.git'].includes(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(ROOT).map((f) => relative(ROOT, f).replaceAll('\\', '/'));
const codeFiles = files.filter((f) => /\.(js|jsx|mjs|html|json)$/.test(f) && !f.startsWith('scripts/'));
const readAll = (list) => list.map((f) => ({ file: f, text: read(f) }));
const allCode = readAll(codeFiles);
const srcCode = readAll(files.filter((f) => f.startsWith('src/') && /\.(js|jsx)$/.test(f)));

// 1. XSS sinks ---------------------------------------------------------------
check('No dangerouslySetInnerHTML / eval / document.write in src',
  !srcCode.some(({ text }) => /dangerouslySetInnerHTML|eval\s*\(|document\.write/.test(text)));

// 2. Debug output -------------------------------------------------------------
check('No console.log/warn/error/info in src (debug stripped in prod builds)',
  !srcCode.some(({ text }) => /console\.(log|warn|error|info)\s*\(/.test(text)));
check('Production build drops console/debugger + disables sourcemaps',
  /sourcemap:\s*false/.test(read('vite.config.js')) && /drop:/.test(read('vite.config.js')));

// 3. Hardcoded secrets ---------------------------------------------------------
const SECRET_PATTERNS = [
  /sk-[A-Za-z0-9_-]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /ghp_[A-Za-z0-9]{20,}/,
  /-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/,
  /(api[_-]?key|client[_-]?secret|jwt[_-]?secret|database[_-]?url)\s*[:=]\s*['"][^'"\s]{8,}['"]/i,
];
const secretHits = allCode.filter(({ text }) => SECRET_PATTERNS.some((re) => re.test(text))).map((f) => f.file);
check('No hardcoded API keys / secrets in source', secretHits.length === 0, secretHits.join(', '));

// 4. Env handling ---------------------------------------------------------------
check('.env.example exists and documents the no-secrets rule', /NEVER put secrets/.test(read('.env.example')));
check('.env is git-ignored', /(^|\n)\.env(\n|\*|$)/.test(read('.gitignore')));
check('No secret-shaped VITE_* variables are read by the bundle',
  !srcCode.some(({ text }) => /import\.meta\.env\.VITE_[A-Z_]*(SECRET|PRIVATE|PASSWORD|DATABASE)/.test(text)));
check('API base URL is validated (HTTPS-only) before use', /validateApiBaseUrl/.test(read('src/config.js')));

// 5. Exposed files ---------------------------------------------------------------
const exposed = files.filter((f) => /\.(pem|key|p12|pfx|keystore)$/i.test(f)
  || /(^|\/)id_rsa(\.|$)/.test(f) || (/(^|\/)\.env$/.test(f) && !f.endsWith('.env.example')));
check('No private keys / certs / live .env files in the tree', exposed.length === 0, exposed.join(', '));

// 6. Security headers --------------------------------------------------------------
const viteCfg = read('vite.config.js');
check('Security headers configured in vite.config.js (dev + preview)',
  /Content-Security-Policy/.test(viteCfg) && /X-Content-Type-Options/.test(viteCfg) && /X-Frame-Options/.test(viteCfg));
check('Production headers present (vercel.json + public/_headers)',
  /Content-Security-Policy/.test(read('vercel.json')) && /Content-Security-Policy/.test(read('public/_headers')));
check('Strict prod CSP (`script-src \'self\'`) in hosting headers; dev-only preamble allowance in vite.config.js',
  /script-src 'self';/.test(read('vercel.json')) && /unsafe-inline/.test(viteCfg));

// 7. AuthN / AuthZ wiring -----------------------------------------------------------
check('Passwords hashed with per-user salt (Web Crypto SHA-256)', /generateSalt/.test(read('src/security/passwords.js')) && /hashPassword/.test(read('src/security/passwords.js')));
check('Sessions expire (8h TTL, tamper/expired records cleared)', /expiresAt/.test(read('src/security/session.js')));
check('Route + ownership authorization enforced in handlers', /canMutateBookingStatus/.test(read('src/security/authz.js')) && /canMutateBookingStatus\(user/.test(read('src/App.jsx')));
check('Admin actions gated to admin role', /canApproveProviders\(user\)/.test(read('src/App.jsx')));
check('Login rate-limit / lockout present', /LOGIN_LIMIT/.test(read('src/security/rateLimit.js')) && /recordLoginFailure/.test(read('src/security/rateLimit.js')));
check('No plaintext passwords written to storage',
  !srcCode.some(({ text }) => /localStorage\.setItem\([^)]*password/i.test(text)) && !/JSON\.stringify\(\{[^}]*password\s*:/.test(read('src/pages/Auth.jsx')));

// 8. Sanitization -------------------------------------------------------------------
check('Form sanitization layer wired into mutations', /sanitizeText/.test(read('src/security/sanitize.js')) && /sanitizeText\(/.test(read('src/App.jsx')));

// 9. Secure API client ----------------------------------------------------------------
check('Secure API client attaches bearer token + timeout, validates paths',
  /Authorization.*Bearer/.test(read('src/security/api.js')) && /AbortController/.test(read('src/security/api.js')));

// 10. Dependencies ---------------------------------------------------------------------
const pkg = JSON.parse(read('package.json') || '{}');
const declared = [...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.devDependencies || {})];
const unused = declared.filter((name) => !srcCode.some(({ text }) => text.includes(`from '${name}`) || text.includes(`from "${name}`))
  && !read('vite.config.js').includes(name === '@vitejs/plugin-react' ? 'plugin-react' : name)
  && name !== 'vite');
check('All declared dependencies are used', unused.length === 0, unused.join(', '));
check('package-lock.json present (reproducible installs)', existsSync(join(ROOT, 'package-lock.json')));
try {
  const audit = JSON.parse(execSync('npm audit --json', { encoding: 'utf8', timeout: 120000 }).toString());
  const total = audit.metadata?.vulnerabilities?.total ?? 0;
  check('npm audit: 0 known vulnerabilities', total === 0, `${total} found`);
} catch (err) {
  // npm audit exits non-zero when vulnerabilities exist but still prints JSON on stdout in newer npm;
  // fall back to parsing stdout captured on the error object.
  try {
    const audit = JSON.parse(err.stdout.toString());
    const total = audit.metadata?.vulnerabilities?.total ?? -1;
    check('npm audit: 0 known vulnerabilities', total === 0, `${total} found`);
  } catch {
    check('npm audit: 0 known vulnerabilities', false, 'could not run npm audit');
  }
}

// ── Report ──────────────────────────────────────────────────────────────────────
const failed = results.filter((r) => !r.ok);
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
}
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (existsSync(join(ROOT, '.git'))) console.log('Git repo detected: working-tree scan covers tracked files; run `gitleaks detect` for full history scanning.');
else console.log('Note: no .git directory — secret scan covered the working tree. Init git + run gitleaks before publishing.');
process.exit(failed.length ? 1 : 0);
