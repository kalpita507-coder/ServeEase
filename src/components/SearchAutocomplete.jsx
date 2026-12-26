import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Layout.jsx';
import { CATEGORIES, inr } from '../data.js';

const CAT_ICON = Object.fromEntries(CATEGORIES.map((c) => [c.name, c.icon]));

/** Flatten approved providers into searchable service suggestions. */
function buildSuggestions(providers, query) {
  const services = [];
  for (const p of providers.filter((x) => x.approved)) {
    for (const s of p.services.filter((x) => x.active)) {
      services.push({
        type: 'service',
        key: `${p.id}-${s.id}`,
        title: s.title,
        subtitle: `${p.business} • ${p.category} • ${p.area}`,
        meta: `from ${inr(s.price)}`,
        category: p.category,
        providerId: p.id,
        serviceId: s.id,
        rating: p.rating,
      });
    }
  }

  const q = query.trim().toLowerCase();
  if (!q) {
    // Popular: one top-rated service per provider, best providers first
    const seen = new Set();
    return services
      .sort((a, b) => b.rating - a.rating)
      .filter((s) => (seen.has(s.providerId) ? false : (seen.add(s.providerId), true)))
      .slice(0, 5)
      .map((s) => ({ ...s, popular: true }));
  }

  const scored = services.map((s) => {
    const title = s.title.toLowerCase();
    let score = 99;
    if (title.startsWith(q)) score = 0;
    else if (title.includes(q)) score = 1;
    else if (s.category.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q)) score = 2;
    return { s, score };
  }).filter((x) => x.score < 99)
    .sort((a, b) => a.score - b.score || b.s.rating - a.s.rating);

  const cats = CATEGORIES
    .filter((c) => c.name.toLowerCase().includes(q))
    .map((c) => ({
      type: 'category', key: `cat-${c.id}`, title: c.name,
      subtitle: 'Category — see all providers', meta: c.jobs ? `${c.jobs} jobs` : '',
      category: c.name, providerId: null,
    }));

  return [...cats, ...scored.map((x) => x.s)].slice(0, 7);
}

function Highlighted({ text, query }) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-mark">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

/**
 * Search input with a live suggestions dropdown of available services.
 * onSelect(item) — parent decides (open provider / set filter).
 * onSubmitSearch() — fired by the footer row / Enter with no highlight.
 */
export default function SearchAutocomplete({
  value,
  onChange,
  providers = [],
  onSelect,
  onSubmitSearch,
  placeholder = 'Search services…',
  ariaLabel = 'Search services',
  id,
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = useMemo(() => buildSuggestions(providers, value || ''), [providers, value]);
  const popular = !value?.trim() && suggestions.length > 0 && suggestions[0]?.popular;

  useEffect(() => { setHighlight(0); }, [value]);

  useEffect(() => {
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const choose = (item) => {
    setOpen(false);
    inputRef.current?.blur();
    onSelect?.(item);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!suggestions.length) return;
      setOpen(true);
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      setHighlight((h) => ((h + dir) % suggestions.length + suggestions.length) % suggestions.length);
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter' && open && suggestions[highlight]) {
      e.preventDefault();
      choose(suggestions[highlight]);
    }
  };

  return (
    <div className="search-auto" ref={rootRef}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={id ? `${id}-listbox` : undefined}
        aria-activedescendant={open && suggestions[highlight] ? `${id || 'search'}-opt-${highlight}` : undefined}
        autoComplete="off"
        maxLength={80}
        value={value}
        placeholder={placeholder}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {open && (
        <div className="search-auto-panel" role="listbox" id={id ? `${id}-listbox` : undefined} aria-label="Service suggestions">
          {suggestions.length === 0 ? (
            <div className="search-auto-empty">
              <Icon name="search" size={18} />
              <span>No services match “{value.trim()}” — try “water”, “fan” or “cleaning”.</span>
            </div>
          ) : (
            <>
              <p className="search-auto-head">{popular ? 'Popular on ServeEase' : 'Available services'}</p>
              {suggestions.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  id={`${id || 'search'}-opt-${i}`}
                  role="option"
                  aria-selected={i === highlight}
                  className={`search-auto-item ${i === highlight ? 'active' : ''}`}
                  onMouseEnter={() => setHighlight(i)}
                  onMouseDown={(e) => { e.preventDefault(); choose(s); }}
                >
                  <span className="search-auto-icon"><Icon name={CAT_ICON[s.category] || 'wrench'} size={16} /></span>
                  <span className="search-auto-text">
                    <strong><Highlighted text={s.title} query={value} /></strong>
                    <small>{s.subtitle}</small>
                  </span>
                  {s.meta && <span className="search-auto-meta">{s.meta}</span>}
                </button>
              ))}
              <button
                type="button"
                className="search-auto-all"
                onMouseDown={(e) => { e.preventDefault(); setOpen(false); onSubmitSearch?.(); }}
              >
                See all results{value.trim() ? ` for “${value.trim()}”` : ''} <Icon name="arrowR" size={14} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
