import { useMemo, useState } from 'react';
import { Icon, Stars, Avatar, StatusPill, EmptyState, FieldError } from '../components/Layout.jsx';
import { SLOTS, futureDays, inr } from '../data.js';
import { StatCard, BookingTimeline } from './CustomerDashboard.jsx';

const ACTIONS = {
  Requested: [
    { to: 'Accepted', label: 'Accept booking', icon: 'check', cls: 'btn-primary' },
    { to: 'Rejected', label: 'Reject', icon: 'x', cls: 'btn-danger-ghost' },
  ],
  Accepted: [
    { to: 'In Progress', label: 'Start work', icon: 'arrowR', cls: 'btn-primary' },
    { to: 'Cancelled', label: 'Cancel', icon: 'x', cls: 'btn-danger-ghost' },
  ],
  'In Progress': [
    { to: 'Completed', label: 'Mark completed', icon: 'check', cls: 'btn-primary' },
  ],
};

export default function ProviderDashboard({ user, provider, bookings, onStatus, onProviderChange, go, notify }) {
  const [tab, setTab] = useState('overview');
  const [svcForm, setSvcForm] = useState({ title: '', desc: '', price: '', duration: '60 min' });
  const [svcErr, setSvcErr] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  const days = useMemo(() => futureDays(7), []);
  const mine = bookings.filter((b) => b.providerId === provider.id);
  const pending = mine.filter((b) => b.status === 'Requested');
  const activeJobs = mine.filter((b) => ['Accepted', 'In Progress'].includes(b.status));
  const completedJobs = mine.filter((b) => b.status === 'Completed');
  const earnings = completedJobs.reduce((s, b) => s + b.price, 0) + 12400; // incl. earlier off-platform total shown as context

  const patch = (fn) => onProviderChange(provider.id, fn);

  const act = (b, to) => {
    if (to === 'Rejected' && !window.confirm(`Reject booking ${b.id} from ${b.customerName}?`)) return;
    if (to === 'Cancelled' && !window.confirm(`Cancel booking ${b.id}? The customer will be notified.`)) return;
    onStatus(b.id, to);
  };

  const addService = (e) => {
    e.preventDefault();
    if (svcForm.title.trim().length < 3) { setSvcErr('Give the service a clear title (min. 3 characters).'); return; }
    if (!svcForm.price || Number(svcForm.price) < 99) { setSvcErr('Set a price of at least ₹99.'); return; }
    if (svcForm.desc.trim().length < 8) { setSvcErr('Add a short description so customers know what is included.'); return; }
    patch((p) => ({
      ...p,
      services: [...p.services, { id: `${p.id}-s${Date.now()}`, title: svcForm.title.trim(), desc: svcForm.desc.trim(), price: Number(svcForm.price), duration: svcForm.duration || '60 min', active: true }],
    }));
    setSvcForm({ title: '', desc: '', price: '', duration: '60 min' });
    setSvcErr('');
    notify('Service added and now visible on your public profile.', 'success');
  };

  const toggleSlotDay = (day) => {
    const off = provider.offDays || [];
    patch((p) => ({ ...p, offDays: off.includes(day) ? off.filter((d) => d !== day) : [...off, day] }));
    notify(off.includes(day) ? `${day} opened for bookings.` : `${day} marked unavailable.`, 'info');
  };

  const toggleTime = (slot) => {
    const off = provider.offSlots || [];
    patch((p) => ({ ...p, offSlots: off.includes(slot) ? off.filter((s) => s !== slot) : [...off, slot] }));
  };

  return (
    <main className="container page-wrap">
      <div className="dash-head">
        <div className="provider-card-head">
          <Avatar name={provider.name} src={provider.avatar} size={58} />
          <div>
            <p className="eyebrow-sm">PROVIDER DASHBOARD</p>
            <h1>{provider.business}</h1>
            <p className="muted small">{provider.category} • {provider.area} • <Stars value={Math.round(provider.rating)} size={12} /> {provider.rating.toFixed(1)} ({provider.reviewCount} reviews)</p>
          </div>
        </div>
        <div className="row-gap">
          <span className={`pill ${provider.approved ? 'pill-completed' : 'pill-requested'}`}>{provider.approved ? 'Approved • Live in search' : 'Pending admin approval'}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => go(`provider:${provider.id}`)}>View public profile</button>
        </div>
      </div>

      <div className="stats-row">
        <StatCard icon="bell" label="New requests" value={pending.length} sub="Awaiting your response" accent={pending.length > 0} />
        <StatCard icon="clock" label="Active jobs" value={activeJobs.length} sub={activeJobs[0] ? `Next: ${activeJobs[0].date}, ${activeJobs[0].slot}` : 'No active jobs'} />
        <StatCard icon="check" label="Completed (ServeEase)" value={completedJobs.length} sub={`${provider.jobsDone}+ lifetime jobs`} />
        <StatCard icon="rupee" label="Earnings estimate" value={inr(earnings)} sub="Pay-after-service settlements" />
      </div>

      <div className="dash-tabs" role="tablist" aria-label="Provider sections">
        {[
          { id: 'overview', label: 'Overview', icon: 'home' },
          { id: 'bookings', label: `Bookings (${mine.length})`, icon: 'calendar' },
          { id: 'services', label: 'My Services', icon: 'wrench' },
          { id: 'availability', label: 'Availability & Profile', icon: 'clock' },
        ].map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`dash-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            <Icon name={t.icon} size={15} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="dash-grid-2">
          <section className="card">
            <h3 className="card-title">Needs your attention</h3>
            {pending.length === 0 && activeJobs.length === 0 ? (
              <EmptyState icon="check" title="All caught up" text="No pending requests or active jobs. New bookings will appear here as notifications too." />
            ) : (
              [...pending, ...activeJobs].map((b) => (
                <div key={b.id} className="attention-row">
                  <Avatar name={b.customerName} size={40} />
                  <div className="min-w-0">
                    <strong>{b.serviceTitle}</strong>
                    <small className="muted">{b.customerName} • {b.date}, {b.slot} • {inr(b.price)}</small>
                  </div>
                  <StatusPill status={b.status} />
                  <button className="btn btn-ghost btn-sm" onClick={() => setTab('bookings')}>Open</button>
                </div>
              ))
            )}
          </section>
          <section className="card">
            <h3 className="card-title">Your live profile</h3>
            <dl className="summary-rows">
              <div><dt>Business</dt><dd>{provider.business}</dd></div>
              <div><dt>Category</dt><dd>{provider.category}</dd></div>
              <div><dt>Base area</dt><dd>{provider.area}</dd></div>
              <div><dt>Also serves</dt><dd>{provider.areas.join(', ')}</dd></div>
              <div><dt>Active services</dt><dd>{provider.services.filter((s) => s.active).length} of {provider.services.length}</dd></div>
              <div><dt>Responds in</dt><dd>{provider.responseTime}</dd></div>
            </dl>
            <button className="btn btn-primary btn-block" onClick={() => setTab('services')}>Manage services &amp; prices</button>
          </section>
        </div>
      )}

      {tab === 'bookings' && (
        mine.length === 0 ? (
          <EmptyState icon="calendar" title="No bookings yet" text="When customers book your services, requests will appear here for you to accept, reject, start and complete." actionLabel="Preview my profile" onAction={() => go(`provider:${provider.id}`)} />
        ) : (
          <div className="booking-list">
            {mine.map((b) => (
              <article key={b.id} className="booking-card card">
                <div className="booking-main">
                  <div className="booking-top">
                    <div className="provider-card-head">
                      <Avatar name={b.customerName} size={50} />
                      <div>
                        <strong>{b.serviceTitle}</strong>
                        <p className="muted small">{b.customerName} • <Icon name="phone" size={12} /> {b.phone}</p>
                      </div>
                    </div>
                    <StatusPill status={b.status} />
                  </div>
                  <div className="booking-meta">
                    <span><Icon name="calendar" size={14} /> {b.date}</span>
                    <span><Icon name="clock" size={14} /> {b.slot}</span>
                    <span><Icon name="pin" size={14} /> {b.address}</span>
                    <span><Icon name="rupee" size={14} /> {inr(b.price)}</span>
                  </div>
                  {b.notes && <p className="booking-notes">Customer note: “{b.notes}”</p>}
                  <p className="tiny muted">Booking ID {b.id}</p>
                  <div className="booking-actions">
                    {(ACTIONS[b.status] || []).map((a) => (
                      <button key={a.to} className={`btn ${a.cls} btn-sm`} onClick={() => act(b, a.to)}>
                        <Icon name={a.icon} size={14} /> {a.label}
                      </button>
                    ))}
                    {b.status === 'Completed' && <span className="pill pill-completed">Paid after service • {inr(b.price)}</span>}
                    {['Rejected', 'Cancelled'].includes(b.status) && <span className="muted small">Closed — no further actions available.</span>}
                  </div>
                </div>
                <div className="booking-track">
                  <h4>Status history</h4>
                  <BookingTimeline history={b.history} />
                </div>
              </article>
            ))}
          </div>
        )
      )}

      {tab === 'services' && (
        <div className="dash-grid-2 wide-left">
          <section className="card">
            <h3 className="card-title">Your services</h3>
            <div className="manage-list">
              {provider.services.map((s) => (
                <div key={s.id} className={`manage-row ${s.active ? '' : 'inactive'}`}>
                  <div className="min-w-0">
                    <strong>{s.title}</strong>
                    <small className="muted block">{s.desc}</small>
                    <small className="muted">{s.duration} • {s.active ? 'Live in search' : 'Hidden'}</small>
                  </div>
                  <div className="manage-actions">
                    {editingId === s.id ? (
                      <>
                        <input className="price-input" type="number" min="99" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} aria-label="New price" />
                        <button className="btn btn-primary btn-sm" onClick={() => {
                          if (!editPrice || Number(editPrice) < 99) { notify('Price must be at least ₹99.', 'error'); return; }
                          patch((p) => ({ ...p, services: p.services.map((x) => x.id === s.id ? { ...x, price: Number(editPrice) } : x) }));
                          setEditingId(null); notify('Price updated.', 'success');
                        }}>Save</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <strong>{inr(s.price)}</strong>
                        <button className="icon-btn bordered" title="Edit price" onClick={() => { setEditingId(s.id); setEditPrice(s.price); }}><Icon name="edit" size={15} /></button>
                        <button className={`btn btn-sm ${s.active ? 'btn-ghost' : 'btn-primary'}`} onClick={() => patch((p) => ({ ...p, services: p.services.map((x) => x.id === s.id ? { ...x, active: !x.active } : x) }))}>
                          {s.active ? 'Pause' : 'Activate'}
                        </button>
                        <button className="icon-btn bordered danger" title="Delete service" onClick={() => { if (window.confirm(`Delete “${s.title}”? It will be removed from your profile.`)) patch((p) => ({ ...p, services: p.services.filter((x) => x.id !== s.id) })); }}><Icon name="trash" size={15} /></button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {provider.services.length === 0 && <p className="muted">No services yet — add your first one on the right.</p>}
            </div>
          </section>

          <section className="card">
            <h3 className="card-title"><Icon name="plus" size={18} /> Add a new service</h3>
            <form onSubmit={addService} noValidate>
              <label className="field"><span>Service title</span>
                <input value={svcForm.title} maxLength={80} onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })} placeholder="e.g. Geyser Installation" />
              </label>
              <label className="field"><span>Description</span>
                <textarea rows={3} maxLength={300} value={svcForm.desc} onChange={(e) => setSvcForm({ ...svcForm, desc: e.target.value })} placeholder="What is included, what to expect…" />
              </label>
              <div className="form-2col">
                <label className="field"><span>Price (₹)</span>
                  <input type="number" min="99" value={svcForm.price} onChange={(e) => setSvcForm({ ...svcForm, price: e.target.value })} placeholder="499" />
                </label>
                <label className="field"><span>Typical duration</span>
                  <input value={svcForm.duration} onChange={(e) => setSvcForm({ ...svcForm, duration: e.target.value })} placeholder="60 min" />
                </label>
              </div>
              <FieldError>{svcErr}</FieldError>
              <button type="submit" className="btn btn-primary btn-block">Add service</button>
            </form>
          </section>
        </div>
      )}

      {tab === 'availability' && (
        <div className="dash-grid-2 wide-left">
          <section className="card">
            <h3 className="card-title"><Icon name="calendar" size={18} /> Weekly availability</h3>
            <p className="muted small">Mark days you are off, and time slots you never offer. Customers only see the remaining slots.</p>
            <h4 className="sub-title">Days off (next 7 days)</h4>
            <div className="slot-grid small-grid">
              {days.map((d) => {
                const off = (provider.offDays || []).includes(d);
                return <button key={d} type="button" className={`slot-btn ${off ? 'taken selected-off' : ''}`} onClick={() => toggleSlotDay(d)}>{d}{off ? ' • Off' : ''}</button>;
              })}
            </div>
            <h4 className="sub-title">Time slots you don’t offer</h4>
            <div className="slot-grid small-grid">
              {SLOTS.map((s) => {
                const off = (provider.offSlots || []).includes(s);
                return <button key={s} type="button" className={`slot-btn ${off ? 'taken selected-off' : ''}`} onClick={() => toggleTime(s)}>{s}{off ? ' • Off' : ''}</button>;
              })}
            </div>
            <p className="tiny muted">Note: already-Accepted bookings are never affected by availability changes.</p>
          </section>

          <section className="card">
            <h3 className="card-title">Provider profile</h3>
            <dl className="summary-rows">
              <div><dt>Provider</dt><dd>{provider.name}</dd></div>
              <div><dt>Business</dt><dd>{provider.business}</dd></div>
              <div><dt>Category</dt><dd>{provider.category}</dd></div>
              <div><dt>Experience</dt><dd>{provider.experience}</dd></div>
              <div><dt>Verified</dt><dd>{provider.verified ? 'Yes — ID & trade cert checked' : 'Verification in progress'}</dd></div>
              <div><dt>Approval</dt><dd>{provider.approved ? 'Approved by ServeEase admin' : 'Awaiting admin approval'}</dd></div>
              <div><dt>Service areas</dt><dd>{provider.areas.join(', ')}</dd></div>
            </dl>
            <p className="muted small">{provider.bio}</p>
            <button className="btn btn-ghost btn-block" onClick={() => go(`provider:${provider.id}`)}>View public profile</button>
          </section>
        </div>
      )}
    </main>
  );
}
