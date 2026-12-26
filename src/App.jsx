import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navbar, Footer, Icon } from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Discover from './pages/Discover.jsx';
import ProviderDetail from './pages/ProviderDetail.jsx';
import { Login, Register } from './pages/Auth.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import ProviderDashboard from './pages/ProviderDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import {
  SEED_PROVIDERS, SEED_BOOKINGS, SEED_REVIEWS, SEED_BOOKING_REVIEWS,
  SEED_NOTIFICATIONS, SEED_COMPLAINTS, SEED_USERS, CATEGORIES, TRANSITIONS,
} from './data.js';
import { createSession, loadSession, clearSession } from './security/session.js';
import {
  isCustomer, canAccessDashboard, canMutateBookingStatus, canEditProviderProfile,
  canApproveProviders, canManageUsers, canResolveComplaints, canManageCategories,
  canReview, canComplain,
} from './security/authz.js';
import { mutationAllowed, recordMutation } from './security/rateLimit.js';
import {
  sanitizeText, sanitizeName, sanitizePhone, sanitizeReview,
  sanitizeComplaintSubject, sanitizeComplaintDetail, sanitizeCategoryName, sanitizePrice,
} from './security/sanitize.js';
import { apiFetch } from './security/api.js';
import { config, validateApiBaseUrl } from './config.js';

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(`se_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};
const save = (key, val) => { try { localStorage.setItem(`se_${key}`, JSON.stringify(val)); } catch { /* ignore */ } };

// Seed-data version: when the seed (providers/bookings/etc.) changes, discard
// stale persisted demo data once so updated providers actually appear.
const SEED_VERSION = '11';
try {
  if (localStorage.getItem('se_seed_version') !== SEED_VERSION) {
    ['providers', 'bookings', 'reviews', 'notifications', 'complaints', 'users', 'categories', 'user', 'credentials', 'session']
      .forEach((k) => localStorage.removeItem(`se_${k}`));
    localStorage.setItem('se_seed_version', SEED_VERSION);
  }
} catch { /* storage unavailable */ }

const nowLabel = () => {
  const d = new Date();
  const date = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  return `Today, ${time}`;
};
const todayStamp = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function App() {
  const [view, setView] = useState('home');
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('se_theme') === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('se_theme', theme); } catch { /* ignore */ }
  }, [theme]);
  // Session is restored only from a valid, unexpired session record.
  // (Legacy plaintext 'se_user' records are discarded — re-login required.)
  const [user, setUser] = useState(() => {
    try { localStorage.removeItem('se_user'); } catch { /* ignore */ }
    return loadSession();
  });
  const [providers, setProviders] = useState(() => load('providers', SEED_PROVIDERS));
  const [bookings, setBookings] = useState(() => load('bookings', SEED_BOOKINGS));
  const [reviews, setReviews] = useState(() => load('reviews', [...SEED_REVIEWS, ...SEED_BOOKING_REVIEWS]));
  const [notifications, setNotifications] = useState(() => load('notifications', SEED_NOTIFICATIONS));
  const [complaints, setComplaints] = useState(() => load('complaints', SEED_COMPLAINTS));
  const [users, setUsers] = useState(() => load('users', SEED_USERS));
  const [categories, setCategories] = useState(() => load('categories', CATEGORIES));
  const [filters, setFilters] = useState({ q: '', category: 'All', state: 'All', city: 'All', area: 'All', maxPrice: 10000, minRating: 0, sort: 'rating', page: 1 });
  const [toasts, setToasts] = useState([]);
  const howRef = useRef(null);

  useEffect(() => { save('providers', providers); }, [providers]);
  useEffect(() => { save('bookings', bookings); }, [bookings]);
  useEffect(() => { save('reviews', reviews); }, [reviews]);
  useEffect(() => { save('notifications', notifications); }, [notifications]);
  useEffect(() => { save('complaints', complaints); }, [complaints]);
  useEffect(() => { save('users', users); }, [users]);
  useEffect(() => { save('categories', categories); }, [categories]);

  const notify = useCallback((msg, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4600);
  }, []);

  const go = useCallback((v) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, []);

  const goHow = useCallback(() => {
    setView('home');
    setTimeout(() => howRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  }, []);

  const pushNotif = useCallback((target, text) => {
    setNotifications((prev) => [{ id: `n${Date.now()}${Math.random().toString(36).slice(2, 6)}`, target, text, at: nowLabel(), read: false }, ...prev]);
  }, []);

  const myNotifications = useMemo(() => {
    if (!user) return [];
    return notifications.filter((n) =>
      n.target === user.email || n.target === user.role || (user.providerId && n.target === user.providerId));
  }, [notifications, user]);

  const markAllRead = useCallback(() => {
    if (!user) return;
    setNotifications((prev) => prev.map((n) =>
      (n.target === user.email || n.target === user.role || (user.providerId && n.target === user.providerId))
        ? { ...n, read: true } : n));
  }, [user]);

  // Optional backend health ping — only when a secure API base URL is configured.
  useEffect(() => {
    if (config.apiBaseUrl && !validateApiBaseUrl()) {
      apiFetch('/health').catch(() => { /* offline/demo mode: silently continue */ });
    }
  }, []);

  // ── Auth ───────────────────────────────────────────────────────────────────
  const handleLogin = async (u) => {
    await createSession(u);
    setUser(u);
    setView(u.role === 'admin' ? 'admin' : u.role === 'provider' ? 'providerDash' : 'customer');
    window.scrollTo(0, 0);
  };
  const handleRegister = async (form) => {
    const entry = { id: `u${Date.now()}`, name: form.name, email: form.email.toLowerCase(), role: form.role, joined: 'Dec 2026', bookings: 0, active: true };
    setUsers((prev) => [...prev, entry]);
    if (form.role === 'provider') {
      const cat = categories.find((c) => c.name === form.category);
      const newId = form.providerId || `p${Date.now()}`;
      setProviders((prev) => [...prev, {
        id: newId, name: form.name, business: form.business, category: form.category,
        area: form.city || form.area || '', state: form.state || '', city: form.city || '', areas: form.city ? [form.city] : [], rating: 5.0, reviewCount: 0, jobsDone: 0,
        priceFrom: 499, experience: 'New to ServeEase', verified: false, approved: false, rejected: false,
        responseTime: '~1 hr', avatar: '', img: cat?.img || SEED_PROVIDERS[0].img,
        bio: `${form.business} is a newly registered ${form.category} provider on ServeEase, currently being verified by the admin team.`,
        services: [
          { id: `${newId}-1`, title: 'General visit & inspection', desc: 'Initial home visit, inspection and transparent quotation before any work begins.', price: 499, duration: '45–60 min', active: true },
          { id: `${newId}-2`, title: 'Standard repair job', desc: 'Most common repair work for this trade, completed in a single visit.', price: 799, duration: '60–90 min', active: true },
        ],
        offDays: [], offSlots: [],
      }]);
      pushNotif('admin', `New provider application: ${form.business} (${form.category}, ${form.city || form.area}, ${form.state}) is awaiting approval.`);
      const providerUser = { name: form.name, email: form.email.toLowerCase(), role: 'provider', providerId: newId };
      await createSession(providerUser);
      setUser(providerUser);
      setView('providerDash');
    } else {
      const customerUser = { name: form.name, email: form.email.toLowerCase(), role: 'customer' };
      await createSession(customerUser);
      setUser(customerUser);
      setView('discover');
    }
    window.scrollTo(0, 0);
  };
  const handleLogout = () => { clearSession(); setUser(null); setView('home'); notify('You have been logged out.', 'info'); };

  // ── Booking lifecycle ──────────────────────────────────────────────────────
  const slotConflict = (providerId, date, slot, exceptId) =>
    bookings.some((b) => b.id !== exceptId && b.providerId === providerId && b.date === date && b.slot === slot && ['Accepted', 'In Progress'].includes(b.status));

  const createBooking = (raw) => {
    if (!isCustomer(user)) { notify('Only customer accounts can create bookings.', 'error'); return false; }
    if (!mutationAllowed(user.email, 'booking:create')) { notify('You are creating bookings too quickly. Please wait a moment.', 'error'); return false; }
    // Sanitize + take trusted values from the session/provider, never from form claims.
    const provider = providers.find((p) => p.id === raw.providerId);
    if (!provider || !provider.approved) { notify('This provider is not available for booking.', 'error'); return false; }
    const service = provider.services.find((s) => s.id === raw.serviceId && s.active);
    if (!service) { notify('That service is no longer offered by this provider.', 'error'); return false; }
    const data = {
      customerId: user.email,
      customerName: sanitizeName(raw.customerName) || user.name,
      phone: sanitizePhone(raw.phone),
      providerId: provider.id,
      serviceId: service.id,
      serviceTitle: service.title,
      category: provider.category,
      date: sanitizeText(raw.date, 30),
      slot: sanitizeText(raw.slot, 20),
      price: sanitizePrice(service.price),
      address: sanitizeText(raw.address, 300),
      notes: sanitizeText(raw.notes, 500),
    };
    if ((provider.offDays || []).includes(data.date) || (provider.offSlots || []).includes(data.slot)) {
      notify('This provider is off at that time. Please pick another slot.', 'error');
      return false;
    }
    if (slotConflict(data.providerId, data.date, data.slot)) {
      notify('That slot was just confirmed for another customer. Please pick a different slot.', 'error');
      return false;
    }
    recordMutation(user.email, 'booking:create');
    const id = `BK-${1000 + Math.floor(Math.random() * 9000) + bookings.length}`;
    const booking = { ...data, id, status: 'Requested', history: [{ status: 'Requested', at: nowLabel() }] };
    setBookings((prev) => [booking, ...prev]);
    pushNotif(data.providerId, `New booking request ${id} from ${data.customerName} — ${data.serviceTitle}, ${data.date} at ${data.slot}.`);
    notify(`Booking ${id} requested. ${provider?.name.split(' ')[0] || 'The provider'} will confirm shortly — track it in your dashboard.`, 'success');
    setTimeout(() => go('customer'), 350);
    return true;
  };

  const changeStatus = (id, to) => {
    const booking = bookings.find((b) => b.id === id);
    if (!booking) return;
    // Authorization: role + ownership + valid transition, re-checked at mutation time.
    if (!canMutateBookingStatus(user, booking, to)) {
      notify(TRANSITIONS[booking.status]?.includes(to)
        ? 'You do not have permission to make that change to this booking.'
        : `"${booking.status} → ${to}" is not a valid status change.`, 'error');
      return;
    }
    if (!mutationAllowed(user.email, 'booking:status')) { notify('Too many booking updates — please wait a moment.', 'error'); return; }
    recordMutation(user.email, 'booking:status');
    if (to === 'Accepted' && slotConflict(booking.providerId, booking.date, booking.slot, id)) {
      notify('This slot is already confirmed for another booking. Accepting would double-book the provider.', 'error');
      return;
    }
    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: to, history: [...b.history, { status: to, at: nowLabel() }] } : b));
    const provider = providers.find((p) => p.id === booking.providerId);
    if (user?.role === 'provider') {
      pushNotif(booking.customerId, `${provider?.business || 'Your provider'} marked ${id} as ${to}.`);
    } else {
      pushNotif(booking.providerId, `${booking.customerName} ${to === 'Cancelled' ? 'cancelled' : 'updated'} booking ${id} (${to}).`);
    }
    if (to === 'Completed') notify(`Booking ${id} completed. Payment of ₹${booking.price.toLocaleString('en-IN')} is collected after service.`, 'success');
    else notify(`Booking ${id} is now ${to}.`, 'success');
  };

  const submitReview = (booking, rating, text) => {
    if (!canReview(user, booking, reviews)) { notify('Only the customer who completed this booking may review it, once.', 'error'); return; }
    if (!mutationAllowed(user.email, 'review:create')) { notify('You are submitting reviews too quickly. Please wait.', 'error'); return; }
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating)) || 0));
    const cleanText = sanitizeReview(text);
    if (!cleanRating || cleanText.length < 4) { notify('Please give a star rating and a short review.', 'error'); return; }
    recordMutation(user.email, 'review:create');
    setReviews((prev) => [...prev, {
      id: `br${Date.now()}`, bookingId: booking.id, providerId: booking.providerId,
      customerId: user.email, customer: user.name, rating: cleanRating, text: cleanText,
      at: todayStamp(), service: booking.serviceTitle,
    }]);
    pushNotif(booking.providerId, `${booking.customerName} left a ${cleanRating}-star review on ${booking.id}.`);
    notify('Thanks! Your review is now live on the provider’s profile.', 'success');
  };

  const submitComplaint = (booking, form) => {
    if (!canComplain(user, booking)) { notify('You can only complain about your own bookings.', 'error'); return; }
    if (!mutationAllowed(user.email, 'complaint:create')) { notify('You are submitting complaints too quickly. Please wait.', 'error'); return; }
    recordMutation(user.email, 'complaint:create');
    const provider = providers.find((p) => p.id === booking.providerId);
    const complaint = {
      id: `C-${500 + complaints.length + 1}`, bookingId: booking.id, customer: user.name, customerEmail: user.email,
      providerBusiness: provider?.business || booking.providerId,
      subject: sanitizeComplaintSubject(form.subject), detail: sanitizeComplaintDetail(form.detail),
      status: 'Open', at: nowLabel(),
    };
    setComplaints((prev) => [complaint, ...prev]);
    pushNotif('admin', `New complaint ${complaint.id} on ${booking.id}: ${complaint.subject}`);
    notify('Complaint submitted. Our admin team will review it with the provider.', 'success');
  };

  // ── Provider / admin mutations ─────────────────────────────────────────────
  const updateProvider = useCallback((id, updater) => {
    if (!canEditProviderProfile(user, id)) { notify('You can only edit your own provider profile.', 'error'); return; }
    setProviders((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const next = updater(p);
      // Sanitize service fields centrally, whatever the form sent.
      return {
        ...next,
        services: (next.services || []).map((s) => ({
          ...s,
          title: sanitizeText(s.title, 80),
          desc: sanitizeText(s.desc, 300),
          duration: sanitizeText(s.duration, 20) || '60 min',
          price: sanitizePrice(s.price),
        })),
      };
    }));
  }, [user, notify]);

  const setProviderApproval = (id, approved, rejected = false) => {
    if (!canApproveProviders(user)) { notify('Only admins can approve providers.', 'error'); return; }
    setProviders((prev) => prev.map((p) => (p.id === id ? { ...p, approved, rejected: approved ? false : rejected } : p)));
  };

  const toggleUser = (id) => {
    if (!canManageUsers(user)) { notify('Only admins can manage users.', 'error'); return; }
    const target = users.find((u) => u.id === id);
    if (target?.email === user.email) { notify('You cannot block your own admin account.', 'error'); return; }
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));
    notify('User status updated.', 'info');
  };

  const resolveComplaint = (id, status) => {
    if (!canResolveComplaints(user)) { notify('Only admins can resolve complaints.', 'error'); return; }
    setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  const addCategory = ({ name, tagline }) => {
    if (!canManageCategories(user)) { notify('Only admins can manage categories.', 'error'); return; }
    const cleanName = sanitizeCategoryName(name);
    if (cleanName.length < 3) { notify('Category name needs at least 3 characters.', 'error'); return; }
    setCategories((prev) => [...prev, { id: `c${Date.now()}`, name: cleanName, tagline: sanitizeText(tagline, 120) || 'New ServeEase category', icon: 'grid', img: SEED_PROVIDERS[0].img, jobs: 'New' }]);
  };

  const resetDemo = () => {
    Object.keys(localStorage).filter((k) => k.startsWith('se_')).forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  // ── Routing ────────────────────────────────────────────────────────────────
  const providerIdFromView = view.startsWith('provider:') ? view.slice('provider:'.length) : null;

  const guard = (requiredRole, element) => {
    if (!user) return <Login key="guard" onLogin={handleLogin} notify={notify} go={go} />;
    if (!canAccessDashboard(user, requiredRole)) {
      return (
        <main className="container page-wrap center-block">
          <div className="card narrow-card">
            <h2>This page belongs to the {requiredRole} dashboard</h2>
            <p className="muted">You are signed in as {user.role}. Role-based access keeps each dashboard separate — switch accounts to view it.</p>
            <button className="btn btn-primary" onClick={() => go(user.role === 'admin' ? 'admin' : user.role === 'provider' ? 'providerDash' : 'customer')}>Go to my dashboard</button>
          </div>
        </main>
      );
    }
    return element;
  };

  const myProvider = user?.providerId ? providers.find((p) => p.id === user.providerId) || providers[0] : providers.find((p) => p.id === 'p1');

  let page;
  if (view === 'home') page = <Home providers={providers} go={go} filters={filters} setFilters={setFilters} user={user} howRef={howRef} reviews={reviews} />;
  else if (view === 'discover') page = <Discover providers={providers} go={go} filters={filters} setFilters={setFilters} reviews={reviews} />;
  else if (providerIdFromView) {
    const provider = providers.find((p) => p.id === providerIdFromView);
    page = provider && provider.approved
      ? <ProviderDetail key={provider.id} provider={provider} go={go} user={user} bookings={bookings} reviews={reviews} onBook={createBooking} notify={notify} />
      : (
        <main className="container page-wrap center-block">
          <div className="card narrow-card">
            <h2>Provider not available</h2>
            <p className="muted">This profile is not live in search right now (it may be awaiting admin approval).</p>
            <button className="btn btn-primary" onClick={() => go('discover')}>Browse live providers</button>
          </div>
        </main>
      );
  }
  else if (view === 'login') page = <Login onLogin={handleLogin} notify={notify} go={go} />;
  else if (view === 'register') page = <Register onRegister={handleRegister} notify={notify} go={go} defaultRole="customer" />;
  else if (view === 'register-provider') page = <Register onRegister={handleRegister} notify={notify} go={go} defaultRole="provider" />;
  else if (view === 'customer') page = guard('customer', <CustomerDashboard
    user={user} providers={providers} reviews={reviews} complaints={complaints}
    bookings={bookings.filter((b) => b.customerId === user?.email)}
    onCancel={(id) => changeStatus(id, 'Cancelled')} onReview={submitReview} onComplaint={submitComplaint} go={go} notify={notify} />);
  else if (view === 'providerDash') page = guard('provider', myProvider && <ProviderDashboard
    user={user} provider={myProvider} bookings={bookings}
    onStatus={changeStatus} onProviderChange={updateProvider} go={go} notify={notify} />);
  else if (view === 'admin') page = guard('admin', <AdminDashboard
    providers={providers} bookings={bookings} users={users} complaints={complaints} categories={categories}
    onApproveProvider={setProviderApproval} onToggleUser={toggleUser} onResolveComplaint={resolveComplaint}
    onAddCategory={addCategory} go={go} notify={notify} />);
  else page = <Home providers={providers} go={go} filters={filters} setFilters={setFilters} user={user} howRef={howRef} reviews={reviews} />;

  return (
    <div className="app-shell">
      <Navbar user={user} view={view} go={go} notifications={myNotifications} onLogout={handleLogout} onReadAll={markAllRead} goHow={goHow} theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      {page}
      <Footer go={go} />
      <button type="button" className="reset-demo" onClick={() => { if (window.confirm('Reset all demo data to the original seed?')) resetDemo(); }} title="Reset demo data">
        Reset demo data
      </button>
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <Icon name={t.type === 'error' ? 'alert' : t.type === 'info' ? 'bell' : 'check'} size={17} />
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
