import { useMemo, useState } from 'react';
import { Icon, Stars, Avatar, StatusPill, EmptyState, FieldError } from '../components/Layout.jsx';
import { STATUSES, inr } from '../data.js';

export function BookingTimeline({ history }) {
  return (
    <ol className="timeline">
      {history.map((h, i) => (
        <li key={i} className={`timeline-item ${i === history.length - 1 ? 'current' : ''}`}>
          <span className="timeline-dot">{i === history.length - 1 && <Icon name="check" size={11} />}</span>
          <span className="timeline-body">
            <strong>{h.status}</strong>
            <small>{h.at}</small>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div className={`stat-card ${accent ? 'accent' : ''}`}>
      <span className="stat-icon"><Icon name={icon} size={20} /></span>
      <div><strong>{value}</strong><span>{label}</span>{sub && <small className="muted">{sub}</small>}</div>
    </div>
  );
}

export default function CustomerDashboard({ user, bookings, providers, reviews, complaints, onCancel, onReview, onComplaint, go, notify }) {
  const [tab, setTab] = useState('All');
  const [reviewFor, setReviewFor] = useState(null);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewErr, setReviewErr] = useState('');
  const [complaintFor, setComplaintFor] = useState(null);
  const [complaintForm, setComplaintForm] = useState({ subject: '', detail: '' });
  const [complaintErr, setComplaintErr] = useState('');

  const providerOf = (id) => providers.find((p) => p.id === id) || {};
  const reviewedIds = new Set(reviews.map((r) => r.bookingId));
  const myComplaints = complaints.filter((c) => c.customerEmail === user.email || c.bookingId && bookings.some((b) => b.id === c.bookingId));

  const filtered = tab === 'All' ? bookings : bookings.filter((b) => b.status === tab);
  const active = bookings.filter((b) => ['Requested', 'Accepted', 'In Progress'].includes(b.status)).length;
  const completed = bookings.filter((b) => b.status === 'Completed').length;
  const upcoming = bookings.find((b) => ['Accepted', 'In Progress'].includes(b.status));

  const submitReview = (e) => {
    e.preventDefault();
    if (!rating) { setReviewErr('Please select a star rating.'); return; }
    if (reviewText.trim().length < 4) { setReviewErr('Please write a short review (min. 4 characters).'); return; }
    onReview(reviewFor, rating, reviewText.trim());
    setReviewFor(null); setRating(0); setReviewText(''); setReviewErr('');
  };

  const submitComplaint = (e) => {
    e.preventDefault();
    if (complaintForm.subject.trim().length < 3 || complaintForm.detail.trim().length < 10) {
      setComplaintErr('Add a subject and a brief description (min. 10 characters).');
      return;
    }
    onComplaint(complaintFor, complaintForm);
    setComplaintFor(null); setComplaintForm({ subject: '', detail: '' }); setComplaintErr('');
  };

  return (
    <main className="container page-wrap">
      <div className="dash-head">
        <div>
          <p className="eyebrow-sm">CUSTOMER DASHBOARD</p>
          <h1>Namaste, {user.name.split(' ')[0]}</h1>
          <p className="muted">Track every booking from Requested to Completed, review finished jobs, and raise complaints when needed.</p>
        </div>
        <button className="btn btn-primary" onClick={() => go('discover')}><Icon name="search" size={16} /> Book a new service</button>
      </div>

      <div className="stats-row">
        <StatCard icon="brief" label="Total bookings" value={bookings.length} sub={`${active} currently active`} />
        <StatCard icon="clock" label="Active bookings" value={active} sub={upcoming ? `Next: ${upcoming.date}, ${upcoming.slot}` : 'Nothing scheduled'} />
        <StatCard icon="check" label="Completed" value={completed} sub={`${bookings.filter((b) => b.status === 'Completed' && !reviewedIds.has(b.id)).length} awaiting your review`} accent />
        <StatCard icon="star" label="Reviews given" value={reviews.filter((r) => r.customerId === user.email).length} sub="One per completed booking" />
      </div>

      <div className="dash-tabs" role="tablist" aria-label="Booking status filter">
        {['All', ...STATUSES].map((s) => (
          <button key={s} role="tab" aria-selected={tab === s} className={`dash-tab ${tab === s ? 'active' : ''}`} onClick={() => setTab(s)}>
            {s} <span className="tab-count">{s === 'All' ? bookings.length : bookings.filter((b) => b.status === s).length}</span>
          </button>
        ))}
      </div>

      {bookings.length === 0 ? (
        <EmptyState icon="calendar" title="No bookings yet" text="Discover verified electricians, plumbers, cleaners and technicians near you, then book your first fixed slot." actionLabel="Find a service" onAction={() => go('discover')} />
      ) : filtered.length === 0 ? (
        <EmptyState icon="eye" title={`No ${tab.toLowerCase()} bookings`} text="Bookings in this state will appear here with their full status history." actionLabel="View all bookings" onAction={() => setTab('All')} />
      ) : (
        <div className="booking-list">
          {filtered.map((b) => {
            const p = providerOf(b.providerId);
            const reviewed = reviewedIds.has(b.id);
            const myReview = reviews.find((r) => r.bookingId === b.id);
            const canCancel = ['Requested', 'Accepted'].includes(b.status);
            return (
              <article key={b.id} className="booking-card card">
                <div className="booking-main">
                  <div className="booking-top">
                    <div className="provider-card-head">
                      <Avatar name={p.name || '?'} src={p.avatar} size={50} />
                      <div>
                        <strong>{b.serviceTitle}</strong>
                        <p className="muted small">{p.business} • {p.name}</p>
                      </div>
                    </div>
                    <StatusPill status={b.status} />
                  </div>
                  <div className="booking-meta">
                    <span><Icon name="calendar" size={14} /> {b.date}</span>
                    <span><Icon name="clock" size={14} /> {b.slot}</span>
                    <span><Icon name="pin" size={14} /> {b.address}</span>
                    <span><Icon name="rupee" size={14} /> {inr(b.price)} <em>(pay after service)</em></span>
                  </div>
                  {b.notes && <p className="booking-notes">“{b.notes}”</p>}
                  <p className="tiny muted">Booking ID {b.id}</p>

                  <div className="booking-actions">
                    {canCancel && (
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => { if (window.confirm(`Cancel booking ${b.id}? The provider will be notified.`)) onCancel(b.id); }}>
                        <Icon name="x" size={14} /> Cancel booking
                      </button>
                    )}
                    {b.status === 'Completed' && !reviewed && (
                      <button className="btn btn-primary btn-sm" onClick={() => setReviewFor(b)}><Icon name="star" size={14} /> Write a review</button>
                    )}
                    {b.status === 'Completed' && reviewed && myReview && (
                      <span className="reviewed-note"><Stars value={myReview.rating} size={13} /> “{myReview.text}”</span>
                    )}
                    {['Completed', 'In Progress', 'Accepted'].includes(b.status) && (
                      <button className="btn btn-ghost btn-sm" onClick={() => { setComplaintFor(b); setComplaintErr(''); }}><Icon name="flag" size={14} /> File a complaint</button>
                    )}
                    <button className="btn btn-ghost btn-sm" onClick={() => go(`provider:${b.providerId}`)}><Icon name="eye" size={14} /> View provider</button>
                  </div>

                  {complaintFor?.id === b.id && (
                    <form className="inline-form" onSubmit={submitComplaint} noValidate>
                      <h4>Complaint about {b.id}</h4>
                      <label className="field"><span>Subject</span>
                        <input value={complaintForm.subject} maxLength={120} onChange={(e) => setComplaintForm({ ...complaintForm, subject: e.target.value })} placeholder="e.g. Charged extra for spares" />
                      </label>
                      <label className="field"><span>Details</span>
                        <textarea rows={3} maxLength={1000} value={complaintForm.detail} onChange={(e) => setComplaintForm({ ...complaintForm, detail: e.target.value })} placeholder="What happened? Our admin team will review this with the provider." />
                      </label>
                      <FieldError>{complaintErr}</FieldError>
                      <div className="row-gap">
                        <button type="submit" className="btn btn-primary btn-sm">Submit complaint</button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setComplaintFor(null)}>Dismiss</button>
                      </div>
                    </form>
                  )}
                </div>
                <div className="booking-track">
                  <h4>Status history</h4>
                  <BookingTimeline history={b.history} />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {myComplaints.length > 0 && (
        <section className="card complaints-summary">
          <h3 className="card-title"><Icon name="flag" size={18} /> Your complaints</h3>
          {myComplaints.map((c) => (
            <div key={c.id} className="complaint-row">
              <span><strong>{c.subject}</strong><small>{c.bookingId} • {c.at}</small></span>
              <span className={`pill ${c.status === 'Resolved' ? 'pill-completed' : 'pill-requested'}`}>{c.status}</span>
            </div>
          ))}
        </section>
      )}

      {/* Review modal */}
      {reviewFor && (
        <div className="modal-backdrop" onClick={() => setReviewFor(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submitReview} noValidate>
            <div className="modal-head">
              <div>
                <h3>Review your booking</h3>
                <p className="muted small">{reviewFor.serviceTitle} • {providerOf(reviewFor.providerId).business} • {reviewFor.id}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setReviewFor(null)} aria-label="Close"><Icon name="x" size={20} /></button>
            </div>
            <div className="review-stars">
              <Stars value={rating} size={34} interactive onRate={setRating} />
              <span className="muted">{rating ? `${rating} / 5` : 'Tap a star to rate'}</span>
            </div>
            <label className="field">
              <span>Your review</span>
              <textarea rows={4} maxLength={500} value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="How was the punctuality, quality and pricing?" />
            </label>
            <FieldError>{reviewErr}</FieldError>
            <p className="tiny muted">One review per completed booking — yours is final once submitted.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setReviewFor(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Submit review</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
