import { useMemo, useState } from 'react';
import { Icon, Avatar, StatusPill, EmptyState, FieldError } from '../components/Layout.jsx';
import { STATUSES, inr } from '../data.js';
import { StatCard } from './CustomerDashboard.jsx';
import FancySelect from '../components/FancySelect.jsx';

export default function AdminDashboard({ providers, bookings, users, complaints, categories, onApproveProvider, onToggleUser, onResolveComplaint, onAddCategory, go, notify }) {
  const [tab, setTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState('All');
  const [catForm, setCatForm] = useState({ name: '', tagline: '' });
  const [catErr, setCatErr] = useState('');

  const pendingProviders = providers.filter((p) => !p.approved && !p.rejected);
  const openComplaints = complaints.filter((c) => c.status === 'Open');
  const revenue = bookings.filter((b) => b.status === 'Completed').reduce((s, b) => s + b.price, 0);
  const filteredBookings = statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);
  const providerOf = (id) => providers.find((p) => p.id === id);

  const addCategory = (e) => {
    e.preventDefault();
    if (catForm.name.trim().length < 3) { setCatErr('Category name needs at least 3 characters.'); return; }
    if (categories.some((c) => c.name.toLowerCase() === catForm.name.trim().toLowerCase())) { setCatErr('This category already exists.'); return; }
    onAddCategory(catForm);
    setCatForm({ name: '', tagline: '' }); setCatErr('');
    notify(`Category “${catForm.name.trim()}” added.`, 'success');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'home' },
    { id: 'approvals', label: `Provider Approvals (${pendingProviders.length})`, icon: 'shield' },
    { id: 'users', label: 'Users', icon: 'user' },
    { id: 'bookings', label: 'All Bookings', icon: 'calendar' },
    { id: 'complaints', label: `Complaints (${openComplaints.length})`, icon: 'flag' },
    { id: 'categories', label: 'Categories', icon: 'grid' },
  ];

  return (
    <main className="container page-wrap">
      <div className="dash-head">
        <div>
          <p className="eyebrow-sm">ADMIN CONSOLE</p>
          <h1>Platform operations</h1>
          <p className="muted">Approve providers, manage users and categories, monitor every booking, and resolve customer complaints.</p>
        </div>
        <span className="pill pill-accepted"><Icon name="shield" size={13} /> Admin access</span>
      </div>

      <div className="stats-row">
        <StatCard icon="shield" label="Pending approvals" value={pendingProviders.length} sub="Providers waiting to go live" accent={pendingProviders.length > 0} />
        <StatCard icon="brief" label="Total bookings" value={bookings.length} sub={`${bookings.filter((b) => b.status === 'Completed').length} completed`} />
        <StatCard icon="flag" label="Open complaints" value={openComplaints.length} sub="Need admin action" accent={openComplaints.length > 0} />
        <StatCard icon="rupee" label="Completed value" value={inr(revenue)} sub="Pay-after-service volume" />
      </div>

      <div className="dash-tabs" role="tablist" aria-label="Admin sections">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`dash-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            <Icon name={t.icon} size={15} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="dash-grid-2">
          <section className="card">
            <h3 className="card-title">Awaiting approval</h3>
            {pendingProviders.length === 0 ? (
              <EmptyState icon="check" title="No pending providers" text="Every registered provider has been reviewed. New applications will appear here." />
            ) : pendingProviders.map((p) => (
              <div key={p.id} className="attention-row">
                <Avatar name={p.name} src={p.avatar} size={42} />
                <div className="min-w-0">
                  <strong>{p.business}</strong>
                  <small className="muted">{p.name} • {p.category} • {p.area}</small>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => { onApproveProvider(p.id, true); notify(`${p.business} approved and is now live in search.`, 'success'); }}>Approve</button>
              </div>
            ))}
            {pendingProviders.length > 0 && <button className="btn btn-ghost btn-block" onClick={() => setTab('approvals')}>Review all applications</button>}
          </section>
          <section className="card">
            <h3 className="card-title">Latest bookings</h3>
            {bookings.length === 0 && <p className="muted small">No bookings yet — bookings requested by customers will appear here.</p>}
            {bookings.slice(0, 5).map((b) => (
              <div key={b.id} className="attention-row">
                <Avatar name={b.customerName} size={38} />
                <div className="min-w-0">
                  <strong>{b.serviceTitle}</strong>
                  <small className="muted">{b.id} • {providerOf(b.providerId)?.business} • {b.date}, {b.slot}</small>
                </div>
                <StatusPill status={b.status} />
              </div>
            ))}
            <button className="btn btn-ghost btn-block" onClick={() => setTab('bookings')}>Monitor all bookings</button>
          </section>
        </div>
      )}

      {tab === 'approvals' && (
        pendingProviders.length === 0 && providers.filter((p) => p.approved).length === 0 ? (
          <EmptyState icon="shield" title="No providers registered" text="Provider applications will appear here for approval." />
        ) : (
          <div className="booking-list">
            {pendingProviders.length === 0 && <EmptyState icon="check" title="All applications reviewed" text="No provider is waiting for approval right now." />}
            {pendingProviders.map((p) => (
              <article key={p.id} className="booking-card card flat">
                <div className="provider-card-head">
                  <Avatar name={p.name} src={p.avatar} size={56} />
                  <div>
                    <strong>{p.business}</strong>
                    <p className="muted small">{p.name} • {p.category} • {p.experience} • {p.area}</p>
                    <p className="muted small">Serves: {p.areas.join(', ')} • Starting {inr(p.priceFrom)}</p>
                  </div>
                </div>
                <p className="muted small">{p.bio}</p>
                <div className="booking-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => { onApproveProvider(p.id, true); notify(`${p.business} approved — now visible in search.`, 'success'); }}><Icon name="check" size={14} /> Approve provider</button>
                  <button className="btn btn-danger-ghost btn-sm" onClick={() => { if (window.confirm(`Reject ${p.business}? They will not appear in search.`)) { onApproveProvider(p.id, false, true); notify(`${p.business} application rejected.`, 'info'); } }}><Icon name="x" size={14} /> Reject</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => go(`provider:${p.id}`)}><Icon name="eye" size={14} /> Preview profile</button>
                </div>
              </article>
            ))}

            <section className="card">
              <h3 className="card-title">Live providers</h3>
              {providers.filter((p) => p.approved).map((p) => (
                <div key={p.id} className="attention-row">
                  <Avatar name={p.name} src={p.avatar} size={40} />
                  <div className="min-w-0">
                    <strong>{p.business}</strong>
                    <small className="muted">{p.category} • {p.rating.toFixed(1)}★ • {p.jobsDone}+ jobs</small>
                  </div>
                  <span className="pill pill-completed">Live</span>
                  <button className="btn btn-danger-ghost btn-sm" onClick={() => { if (window.confirm(`Suspend ${p.business}? They will be hidden from search.`)) { onApproveProvider(p.id, false); notify(`${p.business} suspended.`, 'info'); } }}>Suspend</button>
                </div>
              ))}
            </section>
          </div>
        )
      )}

      {tab === 'users' && (
        <section className="card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>User</th><th>Role</th><th>Joined</th><th>Bookings / Jobs</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><span className="cell-user"><Avatar name={u.name} size={34} /><span><strong>{u.name}</strong><small>{u.email}</small></span></span></td>
                    <td><span className="pill pill-status capitalize">{u.role}</span></td>
                    <td>{u.joined}</td>
                    <td>{u.bookings}</td>
                    <td><span className={`pill ${u.active ? 'pill-completed' : 'pill-cancelled'}`}>{u.active ? 'Active' : 'Blocked'}</span></td>
                    <td>
                      <button className={`btn btn-sm ${u.active ? 'btn-danger-ghost' : 'btn-primary'}`} onClick={() => onToggleUser(u.id)}>
                        {u.active ? 'Block' : 'Unblock'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tiny muted">Blocking a user prevents new logins and bookings. Existing booking history is retained for audit.</p>
        </section>
      )}

      {tab === 'bookings' && (
        <>
          <div className="filter-bar-row">
            <div className="sort-field">
              <span>Status</span>
              <FancySelect
                variant="ghost"
                ariaLabel="Filter bookings by status"
                value={statusFilter}
                placeholder="All statuses"
                options={[{ value: 'All', label: 'All statuses' }, ...STATUSES.map((s) => ({ value: s, label: s }))]}
                onChange={setStatusFilter}
              />
            </div>
            <span className="muted small">Showing {filteredBookings.length} of {bookings.length} bookings</span>
          </div>
          {filteredBookings.length === 0 ? (
            <EmptyState icon="calendar" title="No bookings in this state" text="Try another status filter to monitor the rest of the platform activity." actionLabel="Show all bookings" onAction={() => setStatusFilter('All')} />
          ) : (
            <section className="card table-card">
              <div className="table-scroll">
                <table className="data-table">
                  <thead><tr><th>Booking</th><th>Customer</th><th>Provider</th><th>Service</th><th>Slot</th><th>Value</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.id}</strong></td>
                        <td>{b.customerName}</td>
                        <td>{providerOf(b.providerId)?.business || b.providerId}</td>
                        <td>{b.serviceTitle}</td>
                        <td>{b.date}<small>{b.slot}</small></td>
                        <td>{inr(b.price)}</td>
                        <td><StatusPill status={b.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {tab === 'complaints' && (
        complaints.length === 0 ? (
          <EmptyState icon="flag" title="No complaints" text="Customer complaints about quality, pricing or punctuality will appear here for resolution." />
        ) : (
          <div className="booking-list">
            {complaints.map((c) => (
              <article key={c.id} className="booking-card card flat">
                <div className="booking-top">
                  <div>
                    <strong>{c.subject}</strong>
                    <p className="muted small">{c.id} • Booking {c.bookingId} • {c.customer} vs {c.providerBusiness} • {c.at}</p>
                  </div>
                  <span className={`pill ${c.status === 'Resolved' ? 'pill-completed' : 'pill-requested'}`}>{c.status}</span>
                </div>
                <p className="muted">{c.detail}</p>
                <div className="booking-actions">
                  {c.status === 'Open' ? (
                    <button className="btn btn-primary btn-sm" onClick={() => { onResolveComplaint(c.id, 'Resolved'); notify(`Complaint ${c.id} marked resolved.`, 'success'); }}><Icon name="check" size={14} /> Mark resolved</button>
                  ) : (
                    <button className="btn btn-ghost btn-sm" onClick={() => { onResolveComplaint(c.id, 'Open'); notify(`Complaint ${c.id} reopened.`, 'info'); }}>Reopen</button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      )}

      {tab === 'categories' && (
        <div className="dash-grid-2 wide-left">
          <section className="card">
            <h3 className="card-title">Live categories</h3>
            <div className="category-admin-list">
              {categories.map((c) => {
                const count = providers.filter((p) => p.category === c.name).length;
                return (
                  <button key={c.id} className="category-admin-row" onClick={() => { setStatusFilter('All'); notify(`${count} provider(s) listed under ${c.name}.`, 'info'); }}>
                    <span className="stat-icon"><Icon name={c.icon || 'grid'} size={18} /></span>
                    <span className="min-w-0"><strong>{c.name}</strong><small className="muted block">{c.tagline}</small></span>
                    <span className="pill pill-status">{count} providers</span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="card">
            <h3 className="card-title"><Icon name="plus" size={18} /> Add category</h3>
            <form onSubmit={addCategory} noValidate>
              <label className="field"><span>Category name</span>
                <input value={catForm.name} maxLength={40} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="e.g. Pest Control" />
              </label>
              <label className="field"><span>Tagline</span>
                <input value={catForm.tagline} maxLength={120} onChange={(e) => setCatForm({ ...catForm, tagline: e.target.value })} placeholder="Short description shown to customers" />
              </label>
              <FieldError>{catErr}</FieldError>
              <button type="submit" className="btn btn-primary btn-block">Add category</button>
            </form>
            <p className="tiny muted">New categories become selectable for providers at registration and in customer search filters.</p>
          </section>
        </div>
      )}
    </main>
  );
}
