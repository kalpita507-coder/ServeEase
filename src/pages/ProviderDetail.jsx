import { useMemo, useState } from 'react';
import { Icon, Stars, Avatar, StatusPill, FieldError } from '../components/Layout.jsx';
import { SLOTS, futureDays, inr } from '../data.js';

const emailOk = (e) => /.+@.+\..+/.test(e);
const phoneOk = (p) => p.replace(/\D/g, '').length >= 10;

export default function ProviderDetail({ provider, go, user, bookings, reviews, onBook, notify }) {
  const days = useMemo(() => futureDays(7), []);
  const [serviceId, setServiceId] = useState(provider.services.find((s) => s.active)?.id || '');
  const [date, setDate] = useState(days[0]);
  const [slot, setSlot] = useState('');
  const [showBooking, setShowBooking] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: '', address: '', notes: '' });
  const [errors, setErrors] = useState({});

  const service = provider.services.find((s) => s.id === serviceId) || provider.services[0];

  // A slot is taken when an Accepted / In Progress booking already holds it,
  // the provider marked that day off, or the provider doesn't offer that time.
  const dayOff = (provider.offDays || []).includes(date);
  const takenSlots = useMemo(() => {
    const taken = new Set(bookings.filter((b) => b.providerId === provider.id && b.date === date && ['Accepted', 'In Progress'].includes(b.status)).map((b) => b.slot));
    (provider.offSlots || []).forEach((s) => taken.add(s));
    if ((provider.offDays || []).includes(date)) SLOTS.forEach((s) => taken.add(s));
    return taken;
  }, [bookings, provider.id, provider.offDays, provider.offSlots, date]);

  const providerReviews = reviews.filter((r) => r.providerId === provider.id);
  const allReviews = [...providerReviews].sort((a, b) => b.id.localeCompare(a.id));

  const openBooking = () => {
    if (!user) { notify('Please log in or create a free account to book this provider.', 'info'); go('login'); return; }
    if (user.role === 'provider') { notify('Provider accounts cannot book services. Switch to a customer account to try booking.', 'error'); return; }
    if (user.role === 'admin') { notify('Admins cannot place bookings. Use a demo customer account instead.', 'error'); return; }
    if (!slot) { notify('Please choose an available time slot first.', 'error'); return; }
    setForm((f) => ({ ...f, name: user.name }));
    setShowBooking(true);
  };

  const confirm = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Enter the name for this booking.';
    if (!phoneOk(form.phone)) errs.phone = 'Enter a valid phone number (at least 10 digits).';
    if (form.address.trim().length < 10) errs.address = 'Enter a complete service address (min. 10 characters).';
    setErrors(errs);
    if (Object.keys(errs).length) { notify('Please fix the highlighted fields.', 'error'); return; }

    const ok = onBook({
      customerId: user.email,
      customerName: form.name.trim(),
      phone: form.phone.trim(),
      providerId: provider.id,
      serviceId: service.id,
      serviceTitle: service.title,
      category: provider.category,
      date,
      slot,
      price: service.price,
      address: form.address.trim(),
      notes: form.notes.trim(),
    });
    if (ok) setShowBooking(false);
  };

  return (
    <main className="container page-wrap">
      <button className="back-link" onClick={() => go('discover')}><Icon name="chevL" size={16} /> Back to all providers</button>

      <section className="detail-hero card">
        <img src={provider.img} alt={provider.business} className="detail-img" />
        <div className="detail-head">
          <Avatar name={provider.name} src={provider.avatar} size={72} />
          <div className="detail-title">
            <div className="detail-title-row">
              <h1>{provider.business}</h1>
              {provider.verified && <span className="verified-badge light"><Icon name="shield" size={13} /> Verified provider</span>}
            </div>
            <p className="muted">{provider.name} • {provider.category} • {provider.experience} experience</p>
            <div className="provider-meta">
              <span className="rating-chip"><Icon name="star" size={13} /> {provider.rating.toFixed(1)} <span className="muted">({provider.reviewCount + providerReviews.length} reviews)</span></span>
              <span className="meta-item"><Icon name="brief" size={13} /> {provider.jobsDone}+ jobs done</span>
              <span className="meta-item"><Icon name="clock" size={13} /> Responds in {provider.responseTime}</span>
            </div>
            <p className="meta-item"><Icon name="pin" size={14} /> Based in {provider.area} — also serves {provider.areas.filter((a) => !provider.area.startsWith(a)).join(', ')}</p>
          </div>
        </div>
        <p className="detail-bio">{provider.bio}</p>
      </section>

      <div className="detail-layout">
        <div className="detail-main">
          {/* Services */}
          <section className="card">
            <h2 className="card-title">Services offered</h2>
            <p className="muted small">One service per booking. Final price is confirmed by the provider after acceptance — you pay after service.</p>
            <div className="service-list">
              {provider.services.filter((s) => s.active).map((s) => (
                <label key={s.id} className={`service-option ${serviceId === s.id ? 'selected' : ''}`}>
                  <input type="radio" name="service" checked={serviceId === s.id} onChange={() => setServiceId(s.id)} />
                  <span className="service-info">
                    <strong>{s.title}</strong>
                    <small>{s.desc}</small>
                    <small className="muted"><Icon name="clock" size={12} /> {s.duration}</small>
                  </span>
                  <strong className="service-price">{inr(s.price)}</strong>
                </label>
              ))}
              {provider.services.filter((s) => s.active).length === 0 && <p className="muted">This provider has no active services right now.</p>}
            </div>
          </section>

          {/* Slot picker */}
          <section className="card">
            <h2 className="card-title"><Icon name="calendar" size={18} /> Choose a fixed slot</h2>
            <p className="muted small">Greyed-out slots are already confirmed with another customer.</p>
            <div className="day-chips">
              {days.map((d) => (
                <button key={d} type="button" className={`day-chip ${date === d ? 'selected' : ''}`} onClick={() => { setDate(d); setSlot(''); }}>
                  {d}
                </button>
              ))}
            </div>
            <div className="slot-grid">
              {SLOTS.map((s) => {
                const taken = takenSlots.has(s);
                return (
                  <button key={s} type="button" disabled={taken} className={`slot-btn ${slot === s ? 'selected' : ''} ${taken ? 'taken' : ''}`} onClick={() => setSlot(s)}>
                    {s}{taken ? ' • Booked' : ''}
                  </button>
                );
              })}
            </div>
            <p className="slot-hint">
              <Icon name="shield" size={14} /> {dayOff
                ? `This provider is off on ${date}. Please pick another day.`
                : 'Only one Accepted booking can hold a slot — overlapping confirmations are blocked automatically.'}
            </p>
          </section>

          {/* Reviews */}
          <section className="card">
            <h2 className="card-title">Reviews from customers</h2>
            <p className="muted small">One review per completed booking, written only by the customer who booked.</p>
            {allReviews.length === 0 ? (
              <p className="muted empty-inline">No written reviews yet for this provider’s ServeEase bookings.</p>
            ) : (
              <div className="review-list">
                {allReviews.map((r) => (
                  <article key={r.id} className="review-item">
                    <div className="provider-card-head">
                      <Avatar name={r.customer} size={38} />
                      <div>
                        <strong>{r.customer}</strong>
                        <div className="row-gap"><Stars value={r.rating} size={12} /><small className="muted">{r.at}</small></div>
                      </div>
                    </div>
                    {r.service && <p className="review-service">{r.service}</p>}
                    <p>{r.text}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Booking summary */}
        <aside className="card summary-card sticky-card">
          <h3 className="card-title">Booking summary</h3>
          <dl className="summary-rows">
            <div><dt>Provider</dt><dd>{provider.business}</dd></div>
            <div><dt>Service</dt><dd>{service?.title}</dd></div>
            <div><dt>Date</dt><dd>{slot ? date : 'Pick a slot'}</dd></div>
            <div><dt>Time</dt><dd>{slot || '—'}</dd></div>
            <div className="total-row"><dt>Estimated price</dt><dd>{inr(service?.price || 0)}</dd></div>
          </dl>
          <p className="pay-note"><Icon name="rupee" size={15} /> Pay after service — nothing charged now.</p>
          <button className="btn btn-primary btn-block" onClick={openBooking}>Request booking</button>
          <p className="small muted center">Status: <StatusPill status="Requested" /> after you confirm. The provider has to accept before your slot is locked.</p>
        </aside>
      </div>

      {/* Booking modal */}
      {showBooking && (
        <div className="modal-backdrop" onClick={() => setShowBooking(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={confirm} noValidate>
            <div className="modal-head">
              <div>
                <h3>Confirm your booking request</h3>
                <p className="muted small">{service.title} • {date} • {slot} • {provider.business}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setShowBooking(false)} aria-label="Close"><Icon name="x" size={20} /></button>
            </div>

            <label className="field">
              <span>Your name</span>
              <input value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
              <FieldError>{errors.name}</FieldError>
            </label>
            <label className="field">
              <span>Phone number</span>
              <input value={form.phone} maxLength={20} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 …" inputMode="tel" />
              <FieldError>{errors.phone}</FieldError>
            </label>
            <label className="field">
              <span>Service address</span>
              <textarea rows={3} maxLength={300} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Flat / house no., street, area, city, PIN" />
              <FieldError>{errors.address}</FieldError>
            </label>
            <label className="field">
              <span>Notes for the provider <em>(optional)</em></span>
              <textarea rows={2} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Describe the issue, gate/security instructions, spares to carry…" />
            </label>

            <div className="modal-summary">
              <span>Estimated price (pay after service)</span><strong>{inr(service.price)}</strong>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setShowBooking(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Send booking request</button>
            </div>
            <p className="tiny muted center">By confirming you create a <strong>Requested</strong> booking. It becomes confirmed only after {provider.name.split(' ')[0]} accepts.</p>
          </form>
        </div>
      )}
    </main>
  );
}
