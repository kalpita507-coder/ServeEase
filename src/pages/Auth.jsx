import { useState } from 'react';
import { Icon, FieldError } from '../components/Layout.jsx';
import JellyButton from '../components/JellyButton.jsx';
import FancySelect from '../components/FancySelect.jsx';
import { CATEGORIES, SEED_CREDENTIALS } from '../data.js';
import { STATE_NAMES, getCities } from '../data/india.js';
import {
  sanitizeName, sanitizeEmail, sanitizePhone, sanitizeText,
  isValidEmail, isValidPhone,
} from '../security/sanitize.js';
import { verifyPassword, hashPassword, generateSalt, passwordPolicyError } from '../security/passwords.js';
import { loginLockRemainingMs, recordLoginFailure, clearLoginFailures, formatWait } from '../security/rateLimit.js';

const DEMO = {
  provider: { name: 'Rahul Verma', email: 'provider@demo.com', role: 'provider', providerId: 'p1' },
  admin: { name: 'ServeEase Admin', email: 'admin@serveease.com', role: 'admin' },
};

// ── Credential store (salted hashes only — never plaintext) ──────────────────
const CRED_KEY = 'se_credentials';

function loadCredentials() {
  let stored = [];
  try {
    const raw = localStorage.getItem(CRED_KEY);
    stored = raw ? JSON.parse(raw) : [];
  } catch { stored = []; }
  const byEmail = new Map(stored.map((c) => [c.email, c]));
  // Demo seeds are always available (their hashes are public demo material).
  for (const seed of SEED_CREDENTIALS) {
    if (!byEmail.has(seed.email)) byEmail.set(seed.email, { ...seed, ...DEMO_BY_EMAIL[seed.email] });
  }
  byEmail.delete('customer@demo.com'); // default Priya demo login removed
  return [...byEmail.values()];
}

const DEMO_BY_EMAIL = Object.fromEntries(
  Object.values(DEMO).map((u) => [u.email, { name: u.name, role: u.role, providerId: u.providerId }])
);

function findCredential(email) {
  return loadCredentials().find((c) => c.email === email) || null;
}

function saveCredential(cred) {
  const all = loadCredentials().filter((c) => c.email !== cred.email);
  all.push(cred);
  try { localStorage.setItem(CRED_KEY, JSON.stringify(all)); } catch { /* storage unavailable */ }
}

function RoleTabs({ value, onChange, includeAdmin = true }) {
  const roles = [
    { id: 'customer', icon: 'user', label: 'Customer' },
    { id: 'provider', icon: 'brief', label: 'Provider' },
    ...(includeAdmin ? [{ id: 'admin', icon: 'shield', label: 'Admin' }] : []),
  ];
  return (
    <div className="role-tabs" role="tablist" aria-label="Account type">
      {roles.map((r) => (
        <button key={r.id} type="button" role="tab" aria-selected={value === r.id} className={`role-tab ${value === r.id ? 'active' : ''}`} onClick={() => onChange(r.id)}>
          <Icon name={r.icon} size={17} /> {r.label}
        </button>
      ))}
    </div>
  );
}

export function AuthShell({ title, sub, children, aside }) {
  return (
    <main className="auth-wrap">
      <section className="auth-card card">
        <div className="auth-main">
          <p className="eyebrow-sm">SERVEEASE ACCOUNT</p>
          <h1>{title}</h1>
          <p className="muted">{sub}</p>
          {children}
        </div>
        <aside className="auth-aside">
          <p className="eyebrow-sm light">DISCOVER • BOOK • TRACK • REVIEW</p>
          <h2>{aside.title}</h2>
          <p>{aside.text}</p>
          <ul className="auth-points">
            {aside.points.map((pt) => <li key={pt}><Icon name="check" size={16} /> {pt}</li>)}
          </ul>
        </aside>
      </section>
    </main>
  );
}

export function Login({ onLogin, notify, go }) {
  const [role, setRole] = useState('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lockMs, setLockMs] = useState(() => loginLockRemainingMs(''));

  const refreshLock = (em) => setLockMs(loginLockRemainingMs(sanitizeEmail(em)));

  const userFromCredential = (cred) => ({
    name: cred.name || sanitizeEmail(cred.email).split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    email: cred.email,
    role: cred.role || role, // role comes from the stored account, never from the tab alone
    providerId: cred.providerId || undefined,
  });

  const finishLogin = (user) => {
    clearLoginFailures(user.email);
    setFormError('');
    onLogin(user);
    notify(`Welcome back, ${user.name.split(' ')[0]} — signed in as ${user.role}.`, 'success');
  };

  const submit = async (e) => {
    e.preventDefault();
    const cleanEmail = sanitizeEmail(email);
    const errs = {};
    if (!isValidEmail(cleanEmail)) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Enter your password.';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    const locked = loginLockRemainingMs(cleanEmail);
    if (locked > 0) {
      setLockMs(locked);
      setFormError(`Too many failed attempts. This account is temporarily locked — try again in ${formatWait(locked)}.`);
      return;
    }

    setBusy(true);
    try {
      const cred = findCredential(cleanEmail);
      let ok = false;
      if (cred) {
        ok = await verifyPassword(password, cred.salt, cred.hash);
      } else {
        // Dummy verification so unknown emails cost the same work (no enumeration oracle).
        await verifyPassword(password, 'se-dummy-salt', '0'.repeat(64));
      }
      if (!ok) {
        recordLoginFailure(cleanEmail);
        const remain = loginLockRemainingMs(cleanEmail);
        setLockMs(remain);
        setFormError(remain > 0
          ? `Too many failed attempts. Try again in ${formatWait(remain)}.`
          : 'Invalid email or password. Please check your details and try again.');
        return;
      }
      finishLogin(userFromCredential(cred));
    } finally {
      setBusy(false);
    }
  };

  const demo = async (r) => {
    setRole(r);
    setEmail(DEMO[r].email);
    setPassword('');
    setFormError('');
    const cred = findCredential(DEMO[r].email);
    const ok = cred ? await verifyPassword('demo1234', cred.salt, cred.hash) : false;
    if (!ok) { notify('Demo account could not be verified. Twist: reset demo data and retry.', 'error'); return; }
    finishLogin({ ...DEMO[r] });
  };

  const lockedNow = lockMs > 0 && loginLockRemainingMs(sanitizeEmail(email)) > 0;

  return (
    <AuthShell
      title="Welcome back"
      sub="Log in to track bookings, manage services, or run the platform — based on your role."
      aside={{
        title: 'Three roles. One connected platform.',
        text: 'Customers, providers and admins each get a dedicated dashboard with role-checked actions.',
        points: ['Passwords stored only as salted hashes — never plaintext', 'Login lockout after repeated failed attempts', 'Role and ownership checks on every protected action'],
      }}
    >
      <RoleTabs value={role} onChange={(r) => { setRole(r); refreshLock(DEMO[r]?.email || email); }} />
      <form onSubmit={submit} noValidate className="auth-form">
        <label className="field">
          <span>Email address</span>
          <input type="email" value={email} maxLength={254} onChange={(e) => { setEmail(e.target.value); refreshLock(e.target.value); }} placeholder="you@example.com" autoComplete="email" />
          <FieldError>{errors.email}</FieldError>
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} maxLength={128} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" />
          <FieldError>{errors.password}</FieldError>
        </label>
        {formError && <FieldError>{formError}</FieldError>}
        {lockedNow && <p className="field-note">Account temporarily locked due to failed login attempts. Use “Reset demo data” (bottom-left) or wait, then try again.</p>}
        <JellyButton type="submit" className="btn btn-primary btn-block" disabled={busy || lockedNow}>
          {busy ? 'Verifying…' : `Log in as ${role}`}
        </JellyButton>
      </form>

      <div className="demo-box">
        <p><strong>Try a demo provider/admin account — one click:</strong></p>
        <div className="demo-row">
          <button className="btn btn-ghost btn-sm" onClick={() => demo('provider')}><Icon name="brief" size={15} /> Provider</button>
          <button className="btn btn-ghost btn-sm" onClick={() => demo('admin')}><Icon name="shield" size={15} /> Admin</button>
        </div>
        <p className="tiny muted">Customers: create your own free account below — your name will show in the navbar after login. Demo provider/admin accounts exist only for evaluation.</p>
      </div>

      <p className="auth-switch">New to ServeEase? <button className="link-btn" onClick={() => go('register')}>Create a customer account</button> · <button className="link-btn" onClick={() => go('register-provider')}>Join as a provider</button></p>
    </AuthShell>
  );
}

export function Register({ onRegister, notify, go, defaultRole = 'customer' }) {
  const [role, setRole] = useState(defaultRole === 'provider' ? 'provider' : 'customer');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', phone: '', business: '', category: 'Electrical', state: '', city: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm({ ...form, [k]: v });

  const submit = async (e) => {
    e.preventDefault();
    const clean = {
      name: sanitizeName(form.name),
      email: sanitizeEmail(form.email),
      phone: sanitizePhone(form.phone),
      business: sanitizeText(form.business, 60),
      category: CATEGORIES.some((c) => c.name === form.category) ? form.category : 'Electrical',
      state: STATE_NAMES.includes(form.state) ? form.state : '',
      city: STATE_NAMES.includes(form.state) && getCities(form.state).some((ct) => ct.name === form.city) ? form.city : '',
    };
    const errs = {};
    if (clean.name.length < 2) errs.name = 'Enter your full name.';
    if (!isValidEmail(clean.email)) errs.email = 'Enter a valid email address.';
    const policyErr = passwordPolicyError(form.password);
    if (policyErr) errs.password = policyErr;
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match.';
    if (!isValidPhone(clean.phone)) errs.phone = 'Enter a valid phone number (at least 10 digits).';
    if (role === 'provider' && clean.business.length < 2) errs.business = 'Enter your business / trade name.';
    if (role === 'provider' && !clean.state) errs.state = 'Select your state.';
    if (role === 'provider' && clean.state && !clean.city) errs.city = 'Select your city / town.';
    if (isValidEmail(clean.email) && findCredential(clean.email)) errs.email = 'An account with this email already exists. Log in instead.';
    setErrors(errs);
    if (Object.keys(errs).length) { notify('Please fix the highlighted fields.', 'error'); return; }

    setBusy(true);
    try {
      const salt = generateSalt();
      const hash = await hashPassword(form.password, salt);
      const providerId = role === 'provider' ? `p${Date.now()}` : undefined;
      saveCredential({ email: clean.email, salt, hash, name: clean.name, role, providerId });
      onRegister({ ...clean, role, providerId });
      notify(role === 'provider' ? 'Account created. Your provider profile is pending admin approval — you can set up services now.' : 'Account created. Welcome to ServeEase!', 'success');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={role === 'provider' ? 'Join as a provider' : 'Create your account'}
      sub={role === 'provider' ? 'List your services, set prices and slots, and receive bookings near you.' : 'Book trusted local help in minutes — pay only after the service is done.'}
      aside={{
        title: role === 'provider' ? 'Grow your local business.' : 'Discover • Book • Track • Review',
        text: role === 'provider' ? 'Providers are reviewed by the ServeEase admin team before appearing in search. You can prepare your services right away.' : 'Every booking follows a transparent lifecycle, with notifications at each step.',
        points: role === 'provider'
          ? ['Accept or reject requests — valid status changes only', 'Fixed slots prevent double-booking automatically', 'One review per completed job builds your rating']
          : ['Search, filter and paginate verified providers', 'Fixed slots with overlap protection', 'Pay after service — no advance payment'],
      }}
    >
      <RoleTabs value={role} onChange={(r) => setRole(r)} includeAdmin={false} />
      <p className="tiny muted">Admin accounts are created by the ServeEase team — use the demo admin login instead.</p>

      <form onSubmit={submit} noValidate className="auth-form">
        <label className="field">
          <span>Full name</span>
          <input value={form.name} maxLength={60} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Ramesh Kumar" autoComplete="name" />
          <FieldError>{errors.name}</FieldError>
        </label>
        <div className="form-2col">
          <label className="field">
            <span>Email address</span>
            <input type="email" value={form.email} maxLength={254} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" autoComplete="email" />
            <FieldError>{errors.email}</FieldError>
          </label>
          <label className="field">
            <span>Phone</span>
            <input value={form.phone} maxLength={20} onChange={(e) => set('phone', e.target.value)} placeholder="+91 …" inputMode="tel" autoComplete="tel" />
            <FieldError>{errors.phone}</FieldError>
          </label>
        </div>
        <div className="form-2col">
          <label className="field">
            <span>Password</span>
            <input type="password" value={form.password} maxLength={128} onChange={(e) => set('password', e.target.value)} placeholder="8+ chars, a letter & a number" autoComplete="new-password" />
            <FieldError>{errors.password}</FieldError>
          </label>
          <label className="field">
            <span>Confirm password</span>
            <input type="password" value={form.confirm} maxLength={128} onChange={(e) => set('confirm', e.target.value)} placeholder="Repeat password" autoComplete="new-password" />
            <FieldError>{errors.confirm}</FieldError>
          </label>
        </div>

        {role === 'provider' && (
          <>
            <label className="field">
              <span>Business name</span>
              <input value={form.business} maxLength={60} onChange={(e) => set('business', e.target.value)} placeholder="e.g. Verma Electric Works" />
              <FieldError>{errors.business}</FieldError>
            </label>
            <div className="form-2col">
              <div className="field">
                <span>Category</span>
                <FancySelect
                  ariaLabel="Category"
                  value={form.category}
                  placeholder="Select category"
                  options={CATEGORIES.map((c) => ({ value: c.name, label: c.name }))}
                  onChange={(v) => set('category', v)}
                />
              </div>
              <div className="field">
                <span>State</span>
                <FancySelect
                  ariaLabel="State"
                  searchable
                  value={form.state}
                  placeholder="Select state"
                  options={STATE_NAMES.map((s) => ({ value: s, label: s }))}
                  onChange={(v) => { set('state', v); set('city', ''); }}
                />
                <FieldError>{errors.state}</FieldError>
              </div>
            </div>
            <div className="field">
              <span>City / Town / Village</span>
              <FancySelect
                ariaLabel="City / Town / Village"
                searchable
                disabled={!form.state}
                value={form.city}
                placeholder={form.state ? 'Select city / town' : 'Select a state first'}
                options={getCities(form.state).map((ct) => ({ value: ct.name, label: ct.name }))}
                onChange={(v) => set('city', v)}
              />
              <FieldError>{errors.city}</FieldError>
            </div>
          </>
        )}

        <JellyButton type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account…' : role === 'provider' ? 'Create provider account' : 'Create customer account'}
        </JellyButton>
      </form>
      <p className="auth-switch">Already have an account? <button className="link-btn" onClick={() => go('login')}>Log in</button></p>
    </AuthShell>
  );
}
