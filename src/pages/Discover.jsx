import { useEffect, useMemo, useState } from 'react';
import { Icon, EmptyState } from '../components/Layout.jsx';
import ProviderCard, { ProviderSkeleton } from '../components/ProviderCard.jsx';
import SearchAutocomplete from '../components/SearchAutocomplete.jsx';
import LocationPicker from '../components/LocationPicker.jsx';
import FancySelect from '../components/FancySelect.jsx';
import { CATEGORIES, inr } from '../data.js';

const PAGE_SIZE = 6;

export default function Discover({ providers, go, filters, setFilters, reviews }) {
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const approved = providers.filter((p) => p.approved);

  // Simulated loading state on filter change (mirrors API latency handling)
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(t);
  }, [filters.q, filters.category, filters.state, filters.city, filters.area, filters.maxPrice, filters.minRating, filters.sort, filters.page]);

  const extraCount = useMemo(() => {
    const m = {};
    reviews.forEach((r) => { m[r.providerId] = (m[r.providerId] || 0) + 1; });
    return m;
  }, [reviews]);

  // ── Location proximity ranking ──────────────────────────────────────────
  // ALL providers of the selected category are shown (count always matches
  // the sidebar), ordered closest-first relative to the selected location:
  // exact area (0) → same city (1) → same state (2) → elsewhere (3).
  const hasLocation = ['state', 'city', 'area'].some((k) => filters[k] && filters[k] !== 'All');
  const areaMatch = (p) => filters.area && filters.area !== 'All'
    && (p.areas.some((a) => a.toLowerCase().includes(filters.area.toLowerCase()))
      || p.area.toLowerCase().includes(filters.area.toLowerCase()));
  const rankOf = (p) => {
    if (!hasLocation) return 0;
    if (areaMatch(p)) return 0;
    if (filters.city && filters.city !== 'All' && p.city === filters.city) return 1;
    if (filters.state && filters.state !== 'All' && p.state === filters.state) return 2;
    return 3;
  };
  const isExact = (p) => {
    if (!hasLocation) return true;
    if (filters.area && filters.area !== 'All') return areaMatch(p);
    if (filters.city && filters.city !== 'All') return p.city === filters.city;
    return p.state === filters.state;
  };

  const matchesSearch = (p) => {
    const q = filters.q.trim().toLowerCase();
    const cheapest = Math.min(...p.services.filter((s) => s.active).map((s) => s.price));
    const matchQ = !q || [p.business, p.name, p.category, p.area, p.city, p.state, ...p.areas, ...p.services.map((s) => s.title)]
      .join(' ').toLowerCase().includes(q);
    const matchPrice = filters.category === 'Painting' || cheapest <= filters.maxPrice;
    return matchQ && matchPrice && p.rating >= filters.minRating;
  };

  // Sidebar counts reflect the selected location scope (state-scoped when a
  // state is selected), so the count always matches the providers displayed.
  const categoryCounts = useMemo(() => {
    const hasState = filters.state && filters.state !== 'All';
    const pool = approved.filter((p) => matchesSearch(p) && (!hasState || p.state === filters.state));
    const counts = { All: pool.length };
    CATEGORIES.forEach((cat) => { counts[cat.name] = pool.filter((p) => p.category === cat.name).length; });
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [approved, filters.q, filters.maxPrice, filters.minRating, filters.category, filters.state]);

  const results = useMemo(() => {
    const bySort = (a, b) => {
      switch (filters.sort) {
        case 'price-low': return Math.min(...a.services.filter((s) => s.active).map((s) => s.price)) - Math.min(...b.services.filter((s) => s.active).map((s) => s.price));
        case 'price-high': return Math.max(...b.services.filter((s) => s.active).map((s) => s.price)) - Math.max(...a.services.filter((s) => s.active).map((s) => s.price));
        case 'jobs': return b.jobsDone - a.jobsDone;
        default: return b.rating - a.rating || b.reviewCount - a.reviewCount;
      }
    };
    const pool = approved
      .filter((p) => matchesSearch(p) && (filters.category === 'All' || p.category === filters.category))
      .sort(bySort);
    if (!hasLocation) return pool;
    // Exact location matches only…
    const exact = pool.filter((p) => isExact(p));
    if (exact.length) return exact;
    // …otherwise providers from around the selected area ONLY (same state,
    // same city first). Far-away states are never shown for a location search.
    const hasState = filters.state && filters.state !== 'All';
    if (!hasState) return [];
    const cityBoost = (p) => (filters.city && filters.city !== 'All' && p.city === filters.city ? 0 : 1);
    return pool.filter((p) => p.state === filters.state).sort((a, b) => cityBoost(a) - cityBoost(b) || bySort(a, b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [approved, filters]);

  const displayed = results;
  const exactExists = displayed.some((p) => isExact(p));
  const isFallback = hasLocation && displayed.length > 0 && !exactExists;
  const pages = Math.max(1, Math.ceil(displayed.length / PAGE_SIZE));
  const page = Math.min(filters.page || 1, pages);
  const visible = displayed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const patch = (p) => setFilters({ ...filters, ...p, page: 1 });
  const clearAll = () => setFilters({ q: '', category: 'All', state: 'All', city: 'All', area: 'All', maxPrice: 10000, minRating: 0, sort: 'rating', page: 1 });

  const activeChips = [];
  if (filters.category !== 'All') activeChips.push({ label: filters.category, clear: () => patch({ category: 'All' }) });
  if (filters.state && filters.state !== 'All') activeChips.push({ label: filters.state, clear: () => patch({ state: 'All', city: 'All', area: 'All' }) });
  if (filters.city && filters.city !== 'All') activeChips.push({ label: filters.city, clear: () => patch({ city: 'All', area: 'All' }) });
  if (filters.area && filters.area !== 'All') activeChips.push({ label: filters.area, clear: () => patch({ area: 'All' }) });
  if (filters.minRating > 0) activeChips.push({ label: `${filters.minRating}★ & above`, clear: () => patch({ minRating: 0 }) });
  if (filters.maxPrice < 10000) activeChips.push({ label: `Under ${inr(filters.maxPrice)}`, clear: () => patch({ maxPrice: 10000 }) });

  // One ready-to-book work per category — from around the selected area only:
  // same city first, then same state. Categories with no provider in the
  // selected state are skipped (never filled with far-away providers).
  const popularWorks = CATEGORIES.map((cat) => {
    const inCat = approved.filter((p) => p.category === cat.name);
    const hasState = filters.state && filters.state !== 'All';
    const hasCity = filters.city && filters.city !== 'All';
    let pool = inCat;
    if (hasState) {
      pool = inCat.filter((p) => p.state === filters.state);
      if (!pool.length) return null;
      if (hasCity) {
        const local = pool.filter((p) => p.city === filters.city);
        if (local.length) pool = local;
      }
    }
    const best = [...pool].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)[0];
    if (!best) return null;
    const service = [...best.services.filter((s) => s.active)].sort((a, b) => a.price - b.price)[0] || best.services[0];
    return { cat, provider: best, service };
  }).filter(Boolean);

  return (
    <main className="container page-wrap">
      <div className="page-head">
        <p className="eyebrow-sm">SERVICE DISCOVERY</p>
        <h1>Find trusted professionals</h1>
        <p className="muted">Compare verified providers by category, price, rating and service area. One service per booking, fixed slots, pay after service.</p>
      </div>

      <div className="discover-search">
        <label className="search-field">
          <Icon name="search" size={18} />
          <SearchAutocomplete
            id="discover-search"
            value={filters.q}
            onChange={(v) => patch({ q: v })}
            providers={providers}
            placeholder="Search services, providers or areas…"
            ariaLabel="Search"
            onSelect={(item) => (item.type === 'category'
              ? patch({ category: item.category, q: '' })
              : patch({ q: item.title }))}
          />
          {filters.q && <button type="button" className="icon-btn" onClick={() => patch({ q: '' })} aria-label="Clear search"><Icon name="x" size={16} /></button>}
        </label>
        <div className="sort-field">
          <span>Sort</span>
          <FancySelect
            variant="ghost"
            ariaLabel="Sort results"
            value={filters.sort}
            placeholder="Top rated"
            options={[
              { value: 'rating', label: 'Top rated' },
              { value: 'price-low', label: 'Price: low to high' },
              { value: 'price-high', label: 'Price: high to low' },
              { value: 'jobs', label: 'Most jobs done' },
            ]}
            onChange={(v) => patch({ sort: v })}
          />
        </div>
        <button className="btn btn-ghost filters-toggle" onClick={() => setShowFilters((s) => !s)}>
          <Icon name="grid" size={16} /> Filters {activeChips.length > 0 && <span className="chip-count">{activeChips.length}</span>}
        </button>
      </div>

      {activeChips.length > 0 && (
        <div className="chip-row">
          {activeChips.map((c) => (
            <button key={c.label} className="filter-chip" onClick={c.clear}>{c.label} <Icon name="x" size={13} /></button>
          ))}
          <button className="link-btn" onClick={clearAll}>Clear all</button>
        </div>
      )}

      <div className="discover-layout">
        <aside className={`filter-panel ${showFilters ? 'open' : ''}`}>
          <div className="filter-group">
            <h4>Category</h4>
            {['All', ...CATEGORIES.map((c) => c.name)].map((c) => (
              <label key={c} className="radio-row">
                <input type="radio" name="cat" checked={filters.category === c} onChange={() => patch({ category: c })} />
                <span>{c === 'All' ? 'All categories' : c}</span>
                <span className="count">{categoryCounts[c] ?? 0}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Location — State › City › Area</h4>
            <LocationPicker
              layout="stack"
              showSearch
              searchId="discover-place-search"
              value={{ state: filters.state || 'All', city: filters.city || 'All', area: filters.area || 'All' }}
              onChange={(loc) => patch(loc)}
            />
          </div>

          <div className="filter-group">
            <h4>Max starting price</h4>
            <input type="range" min={300} max={10000} step={250} value={filters.maxPrice} onChange={(e) => patch({ maxPrice: Number(e.target.value) })} className="range" aria-label="Maximum price" />
            <p className="range-label">Up to <strong>{inr(filters.maxPrice)}</strong></p>
          </div>

          <div className="filter-group">
            <h4>Minimum rating</h4>
            {[0, 4.5, 4.7, 4.8, 4.9].map((r) => (
              <label key={r} className="radio-row">
                <input type="radio" name="rating" checked={filters.minRating === r} onChange={() => patch({ minRating: r })} />
                <span>{r === 0 ? 'Any rating' : `${r}★ & above`}</span>
              </label>
            ))}
          </div>

          <button className="btn btn-ghost btn-block" onClick={clearAll}>Reset filters</button>
        </aside>

        <section className="discover-results">
          <p className="results-line" aria-live="polite">
            {loading ? 'Searching providers…'
              : `${displayed.length} provider${displayed.length === 1 ? '' : 's'} found`}
            {filters.category !== 'All' && <> for <strong>{filters.category}</strong></>}
          </p>

          {!loading && isFallback && (
            <div className="fallback-banner" role="status">
              <strong><Icon name="pin" size={16} /> No exact match in {[filters.area, filters.city, filters.state].filter((x) => x && x !== 'All').join(' › ') || 'this area'} yet — showing providers from around that area
                {filters.state && filters.state !== 'All' ? ` (${filters.state})` : ''} you can book.</strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => patch({ state: 'All', city: 'All', area: 'All' })}>Clear location</button>
            </div>
          )}

          {loading ? (
            <div className="provider-grid">{Array.from({ length: 6 }).map((_, i) => <ProviderSkeleton key={i} />)}</div>
          ) : displayed.length === 0 ? (
            <EmptyState
              icon="search"
              title="No providers match those filters"
              text="Try a different category or rating, or pick one of the popular works below (one for every category)."
              actionLabel="Clear all filters"
              onAction={clearAll}
            />
          ) : (
            <>
              <div className="provider-grid">
                {visible.map((p) => (
                  <ProviderCard
                    key={p.id}
                    provider={p}
                    extraReviews={extraCount[p.id] || 0}
                    note={isFallback ? `Serves nearby • based in ${p.city}, ${p.state}` : undefined}
                    onOpen={(id) => go(`provider:${id}`)}
                  />
                ))}
              </div>
              {pages > 1 && (
                <nav className="pagination" aria-label="Results pages">
                  <button className="icon-btn bordered" disabled={page === 1} onClick={() => setFilters({ ...filters, page: page - 1 })} aria-label="Previous page"><Icon name="chevL" size={18} /></button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button key={n} className={`page-btn ${n === page ? 'active' : ''}`} onClick={() => setFilters({ ...filters, page: n })}>{n}</button>
                  ))}
                  <button className="icon-btn bordered" disabled={page === pages} onClick={() => setFilters({ ...filters, page: page + 1 })} aria-label="Next page"><Icon name="chevR" size={18} /></button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

      {/* Always-visible works to pick from — one per category, even when filters match nothing */}
      <section className="popular-works" aria-label="Popular works by category">
        <div className="section-head works-head">
          <div>
            <p className="eyebrow-sm">POPULAR WORKS</p>
            <h2 className="works-title">Pick a work to get started</h2>
            <p className="muted small">Ready-to-book works from around your selected area — tap any work to view its provider and choose a slot.</p>
          </div>
        </div>
        {popularWorks.length === 0 ? (
          <p className="muted">No works listed in {filters.state} yet — try another state or clear the location filter.</p>
        ) : (
        <div className="work-grid">
          {popularWorks.map(({ cat, provider: p, service: s }) => (
            <article key={cat.id} className="provider-card work-card">
              <button type="button" className="provider-card-img" onClick={() => go(`provider:${p.id}`)} aria-label={`View work: ${s.title} by ${p.business}`}>
                <img src={p.img} alt={s.title} loading="lazy" />
                <span className="provider-card-cat">{cat.name}</span>
                {p.verified && <span className="verified-badge"><Icon name="shield" size={13} /> Verified</span>}
              </button>
              <div className="provider-card-body">
                <h3>{s.title}</h3>
                <p className="muted small">{p.business} • {p.city}, {p.state}</p>
                <div className="provider-meta">
                  <span className="rating-chip"><Icon name="star" size={13} /> {p.rating.toFixed(1)}</span>
                  <span className="meta-item"><Icon name="clock" size={13} /> {s.duration}</span>
                  <span className="meta-item"><Icon name="pin" size={13} /> {p.area}</span>
                </div>
                <div className="provider-card-foot">
                  <div><span className="price-from">from</span><strong className="price">{inr(s.price)}</strong></div>
                  <button className="btn btn-primary btn-sm" onClick={() => go(`provider:${p.id}`)}>View work</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
      </section>
    </main>
  );
}
