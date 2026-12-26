import { useState } from 'react';
import { Icon, Stars, Avatar } from '../components/Layout.jsx';
import ProviderCard from '../components/ProviderCard.jsx';
import FlexCarousel from '../components/FlexCarousel.jsx';
import LetterSwap from '../components/LetterSwap.jsx';
import SearchAutocomplete from '../components/SearchAutocomplete.jsx';
import LocationPicker from '../components/LocationPicker.jsx';
import FancySelect from '../components/FancySelect.jsx';
import { CATEGORIES, FAQ_ITEMS } from '../data.js';

const STEPS = [
  { n: '01', icon: 'search', title: 'Discover', text: 'Search categories, compare verified providers, prices, ratings and service areas near you.' },
  { n: '02', icon: 'calendar', title: 'Book', text: 'Choose a fixed appointment slot for one service. Pay after service — no advance needed.' },
  { n: '03', icon: 'eye', title: 'Track', text: 'Follow Requested → Accepted → In Progress → Completed with live in-app updates and history.' },
  { n: '04', icon: 'star', title: 'Review', text: 'Rate your completed booking once. Honest reviews keep the whole network accountable.' },
];

const ROLES = [
  { n: '01', icon: 'user', title: 'Customer', text: 'Search services, compare providers, request a booking, track progress, and review completed services.', cta: 'Browse services', view: 'discover' },
  { n: '02', icon: 'brief', title: 'Service Provider', text: 'Manage services, prices, service areas and available slots. Accept or reject requests and update work status.', cta: 'Provider dashboard', view: 'providerDash' },
  { n: '03', icon: 'shield', title: 'Admin', text: 'Approve providers, manage users and categories, monitor bookings, and handle customer complaints.', cta: 'Admin console', view: 'admin' },
];

// No predefined testimonials — this section only shows real reviews
// submitted for completed bookings (reviews carrying a bookingId).
export default function Home({ providers, go, filters, setFilters, user, howRef, reviews = [] }) {
  const liveReviews = [...reviews].filter((r) => r.bookingId).slice(-3).reverse();
  const [q, setQ] = useState(filters.q || '');
  const [cat, setCat] = useState(filters.category === 'All' ? 'All' : filters.category);
  const [location, setLocation] = useState({
    state: filters.state || 'All',
    city: filters.city || 'All',
    area: filters.area || 'All',
  });
  const [openFaq, setOpenFaq] = useState(0);

  const approved = providers.filter((p) => p.approved);
  const featured = [...approved].sort((a, b) => b.rating - a.rating).slice(0, 3);
  const totalJobs = approved.reduce((s, p) => s + p.jobsDone, 0);

  const doSearch = () => {
    setFilters({ ...filters, q, category: cat, state: location.state, city: location.city, area: location.area, page: 1 });
    go('discover');
  };
  const search = (e) => { e.preventDefault(); doSearch(); };

  const pickCategory = (name) => {
    setFilters({ ...filters, category: name, page: 1 });
    go('discover');
  };

  const carouselItems = CATEGORIES.map((c) => ({
    src: c.img,
    alt: `${c.name} service on ServeEase`,
    title: c.name,
    subtitle: `${c.tagline} • ${c.jobs} jobs booked`,
    value: c.name,
  }));

  return (
    <main>
      {/* ── Intro screen: brand (3D letter swap) + services FlexCarousel ─── */}
      <section className="intro-screen" aria-label="ServeEase — services introduction">
        <div className="container">
          <div className="intro-brand">
            <h1 className="intro-name">
              <LetterSwap segments={[{ text: 'Serve' }, { text: 'Ease', className: 'intro-accent' }]} stagger={55} />
            </h1>
            <p className="intro-sub">
              Local Service Booking Platform — electricians, plumbers, cleaners &amp; appliance technicians.
              <strong> Discover • Book • Track • Review</strong>
            </p>
          </div>
          <div className="intro-carousel">
            <FlexCarousel
              items={carouselItems}
              preset="liquid"
              intro="rise"
              cardHeight={0.5}
              gap={12}
              squeeze={0.2}
              focusOnClick
              captions
              fit="natural"
              radius={0}
              lensWidth={0.74}
              lensHeight={1.18}
              tilt={62}
              roundness={1}
              bend={0.34}
              reach={0.38}
              curl="twist"
              dispersion={0.45}
              liquid={0}
              followCursor={false}
              autoplay={false}
              interval={4}
              captureWheel
              onSelect={(item) => pickCategory(item.value)}
              ariaLabel="ServeEase services — choose a category to explore providers"
            />
          </div>
          <p className="intro-hint">Drag, scroll or press ← → — click the centred service to explore its providers</p>
          <a className="intro-scroll" href="#home-categories">
            Scroll to explore <span className="intro-scroll-icon"><Icon name="chevD" size={16} /></span>
          </a>
        </div>
      </section>

      {/* ── Hero (normal home content below the intro screen) ────────────── */}
      <section className="hero">
        <div className="container hero-copy hero-copy-center">
            <p className="eyebrow"><span className="eyebrow-dot" /> DISCOVER • BOOK • TRACK • REVIEW</p>
            <h2>Trusted local help,<br />booked in <span className="text-teal">minutes.</span></h2>
            <p className="hero-sub">Find and book electricians, plumbers, cleaners and appliance technicians near you — with clear availability, fixed slots and pay-after-service.</p>

            <div className="hero-location">
              <LocationPicker value={location} onChange={setLocation} showSearch searchId="hero-place-search" />
            </div>

            <form className="hero-search" onSubmit={search} role="search">
              <label className="hero-field grow">
                <Icon name="search" size={17} />
                <SearchAutocomplete
                  id="hero-search"
                  value={q}
                  onChange={setQ}
                  providers={providers}
                  placeholder="What do you need help with? e.g. leak repair"
                  ariaLabel="Search services or providers"
                  onSelect={(item) => (item.type === 'category' ? pickCategory(item.category) : go(`provider:${item.providerId}`))}
                  onSubmitSearch={doSearch}
                />
              </label>
              <div className="hero-field">
                <Icon name="grid" size={16} />
                <FancySelect
                  variant="ghost"
                  ariaLabel="Category"
                  value={cat}
                  placeholder="All categories"
                  options={[{ value: 'All', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c.name, label: c.name }))]}
                  onChange={setCat}
                />
              </div>
              <button type="submit" className="btn btn-dark hero-search-btn">Search</button>
            </form>

            <div className="hero-trust">
              <span><Icon name="shield" size={15} /> Verified providers</span>
              <span><Icon name="check" size={15} /> Pay after service</span>
              <span><Icon name="clock" size={15} /> Fixed slots, no waiting</span>
            </div>
          </div>


        <div className="container">
          <div className="stats-bar">
            <div><strong>{(totalJobs / 1000).toFixed(1)}k+</strong><span>Jobs completed</span></div>
            <div><strong>{approved.length * 14}+</strong><span>Verified providers</span></div>
            <div><strong>4.8 ★</strong><span>Average rating</span></div>
            <div><strong>12 cities</strong><span>Services expanding</span></div>
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────────────────── */}
      <section className="section container" id="home-categories">
        <div className="section-head">
          <div>
            <p className="eyebrow-sm">SERVICE CATEGORIES</p>
            <h2>What do you need done?</h2>
          </div>
          <button className="btn btn-ghost" onClick={() => go('discover')}>View all providers <Icon name="arrowR" size={16} /></button>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((c) => (
            <button key={c.id} className="category-card" onClick={() => pickCategory(c.name)}>
              <img src={c.img} alt={c.name} loading="lazy" />
              <span className="category-overlay">
                <span className="category-icon"><Icon name={c.icon} size={20} /></span>
                <span className="category-text">
                  <strong>{c.name}</strong>
                  <small>{c.tagline}</small>
                  <small className="cat-jobs">{c.jobs} jobs booked</small>
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="section section-alt" ref={howRef} id="how">
        <div className="container">
          <div className="section-head center">
            <div>
              <p className="eyebrow-sm">HOW SERVEEASE WORKS</p>
              <h2>Four steps. Zero phone-tag.</h2>
              <p className="muted lead">A clear booking lifecycle — Requested, Accepted, In Progress, Completed — with Rejected and Cancelled handled cleanly at every stage.</p>
            </div>
          </div>
          <div className="steps-grid">
            {STEPS.map((s) => (
              <article key={s.n} className="step-card">
                <span className="step-num">{s.n}</span>
                <span className="step-icon"><Icon name={s.icon} size={24} /></span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>

          <div className="lifecycle-strip" aria-label="Booking lifecycle">
            {['Requested', 'Accepted', 'In Progress', 'Completed'].map((s, i, arr) => (
              <span key={s} className="lifecycle-node">
                <span className="pill pill-status">{s}</span>
                {i < arr.length - 1 && <Icon name="arrowR" size={16} />}
              </span>
            ))}
            <span className="lifecycle-alt">or Rejected / Cancelled with a recorded reason</span>
          </div>
        </div>
      </section>

      {/* ── Featured providers ───────────────────────────────────────────── */}
      <section className="section container">
        <div className="section-head">
          <div>
            <p className="eyebrow-sm">TOP RATED NEAR YOU</p>
            <h2>Featured providers</h2>
          </div>
          <button className="btn btn-ghost" onClick={() => go('discover')}>See all providers <Icon name="arrowR" size={16} /></button>
        </div>
        <div className="provider-grid">
          {featured.map((p) => <ProviderCard key={p.id} provider={p} onOpen={(id) => go(`provider:${id}`)} />)}
        </div>
      </section>

      {/* ── Three roles ──────────────────────────────────────────────────── */}
      <section className="section section-navy">
        <div className="container">
          <p className="eyebrow-sm light">THREE ROLES. ONE CONNECTED PLATFORM.</p>
          <h2 className="on-dark">Built for everyone in the loop.</h2>
          <div className="roles-grid">
            {ROLES.map((r) => (
              <article key={r.n} className="role-card">
                <span className="role-num">{r.n}</span>
                <span className="role-icon"><Icon name={r.icon} size={22} /></span>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
                <button className="btn btn-light-ghost btn-sm" onClick={() => go(user && r.view === 'discover' ? 'customer' : r.view)}>{r.cta} <Icon name="arrowR" size={14} /></button>
              </article>
            ))}
          </div>
          <p className="scope-note">Initial scope: one service per booking, fixed appointment slots, and Pay after service. Online payments and live location tracking are optional extensions.</p>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="section container">
        <div className="section-head center">
          <div>
            <p className="eyebrow-sm">REVIEWS &amp; TRUST</p>
            <h2>Loved by customers and providers</h2>
          </div>
        </div>
        {liveReviews.length === 0 ? (
          <div className="reviews-empty">
            <span className="empty-icon"><Icon name="star" size={26} /></span>
            <h3>No reviews yet</h3>
            <p>Reviews from completed bookings will appear here automatically.</p>
          </div>
        ) : (
          <div className="testi-grid">
            {liveReviews.map((t) => (
              <figure key={t.id} className="testi-card">
                <Stars value={t.rating} />
                <blockquote>“{t.text}”</blockquote>
                <figcaption>
                  <Avatar name={t.customer} size={42} />
                  <span><strong>{t.customer}</strong><small>{t.service || 'Verified booking'}{t.at ? ` • ${t.at}` : ''}</small></span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* ── Provider CTA ─────────────────────────────────────────────────── */}
      <section className="container">
        <div className="cta-band">
          <div>
            <h2>Are you a local service professional?</h2>
            <p>List your services, set your prices and areas, and manage your slots from one dashboard. Get approved by our team and start receiving bookings.</p>
          </div>
          <div className="cta-band-actions">
            <button className="btn btn-light" onClick={() => go('register-provider')}>Join as a provider</button>
            <button className="btn btn-outline-light" onClick={() => go('providerDash')}>View provider demo</button>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section className="section container faq-wrap">
        <div className="section-head center">
          <div>
            <p className="eyebrow-sm">FREQUENTLY ASKED</p>
            <h2>Questions, answered</h2>
          </div>
        </div>
        <div className="faq-list">
          {FAQ_ITEMS.map((f, i) => (
            <div key={f.q} className={`faq-item ${openFaq === i ? 'open' : ''}`}>
              <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i}>
                {f.q} <Icon name="chevD" size={18} />
              </button>
              {openFaq === i && <p className="faq-a">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
