import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Layout.jsx';
import { STATE_NAMES, getCities, getAreas, searchPlaces } from '../data/india.js';
import FancySelect from './FancySelect.jsx';

const ALL_STATES = 'All';
const ALL_CITIES = 'All';
const ALL_AREAS = 'All';
const TYPE_ICON = { state: 'flag', city: 'pin', area: 'pin' };
const TYPE_LABEL = { state: 'State', city: 'City / Town', area: 'Area' };

/**
 * Cascading India location picker.
 * value: { state, city, area } — 'All' means unselected at that level.
 * showSearch: render the "type & search the place" bar on top.
 */
export default function LocationPicker({
  value,
  onChange,
  showSearch = true,
  layout = 'row', // 'row' (hero bar) | 'stack' (discover sidebar)
  searchId = 'place-search',
}) {
  const { state = ALL_STATES, city = ALL_CITIES, area = ALL_AREAS } = value || {};
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef(null);

  const cities = useMemo(() => (state !== ALL_STATES ? getCities(state) : []), [state]);
  const areas = useMemo(() => (state !== ALL_STATES && city !== ALL_CITIES ? getAreas(state, city) : []), [state, city]);
  const suggestions = useMemo(() => searchPlaces(query), [query]);

  useEffect(() => { setHighlight(0); }, [query]);
  useEffect(() => {
    const onDoc = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const pickPlace = (p) => {
    if (p.type === 'state') onChange({ state: p.state, city: ALL_CITIES, area: ALL_AREAS });
    else if (p.type === 'city') onChange({ state: p.state, city: p.city, area: ALL_AREAS });
    else onChange({ state: p.state, city: p.city, area: p.area });
    setQuery('');
    setOpen(false);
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
      pickPlace(suggestions[highlight]);
    }
  };

  const selectedPath = [
    state !== ALL_STATES ? state : null,
    city !== ALL_CITIES ? city : null,
    area !== ALL_AREAS ? area : null,
  ].filter(Boolean).join(' › ');

  return (
    <div className={`location-picker loc-${layout}`}>
      {showSearch && (
        <div className="place-search" ref={rootRef}>
          <Icon name="pin" size={18} className="place-search-icon" />
          <input
            id={searchId}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-label="Search a place — state, city or area"
            placeholder="Search your place — e.g. Chennai, Anna Nagar, Madurai…"
            autoComplete="off"
            maxLength={60}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
            onFocus={() => query.trim() && setOpen(true)}
            onKeyDown={onKeyDown}
          />
          {query && (
            <button type="button" className="icon-btn place-clear" aria-label="Clear place search"
              onMouseDown={(e) => { e.preventDefault(); setQuery(''); }}>
              <Icon name="x" size={15} />
            </button>
          )}
          {open && query.trim() && (
            <div className="search-auto-panel place-panel" role="listbox" aria-label="Places">
              {suggestions.length === 0 ? (
                <div className="search-auto-empty">
                  <Icon name="pin" size={18} />
                  <span>No places match “{query.trim()}”. Try a city like Chennai or Madurai.</span>
                </div>
              ) : suggestions.map((s, i) => (
                <button
                  key={`${s.type}-${s.state}-${s.city || ''}-${s.area || s.label}`}
                  type="button"
                  role="option"
                  aria-selected={i === highlight}
                  className={`search-auto-item ${i === highlight ? 'active' : ''}`}
                  onMouseEnter={() => setHighlight(i)}
                  onMouseDown={(e) => { e.preventDefault(); pickPlace(s); }}
                >
                  <span className="search-auto-icon"><Icon name={TYPE_ICON[s.type]} size={16} /></span>
                  <span className="search-auto-text">
                    <strong>{s.label}</strong>
                    <small>{TYPE_LABEL[s.type]} • {s.path}</small>
                  </span>
                  <span className="search-auto-meta">{s.type}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="loc-selects">
        <div className="loc-field">
          <span>State</span>
          <FancySelect
            ariaLabel="Select state"
            searchable
            value={state}
            placeholder="All states"
            options={[{ value: ALL_STATES, label: 'All states' }, ...STATE_NAMES.map((s) => ({ value: s, label: s }))]}
            onChange={(v) => onChange({ state: v, city: ALL_CITIES, area: ALL_AREAS })}
          />
        </div>

        <div className="loc-field">
          <span>City / Town / Village</span>
          <FancySelect
            ariaLabel="Select city, town or village"
            searchable
            disabled={state === ALL_STATES}
            value={city}
            placeholder={state === ALL_STATES ? 'Select a state first' : 'All cities'}
            options={[
              { value: ALL_CITIES, label: state === ALL_STATES ? 'Select a state first' : 'All cities' },
              ...cities.map((ct) => ({ value: ct.name, label: ct.name })),
            ]}
            onChange={(v) => onChange({ state, city: v, area: ALL_AREAS })}
          />
        </div>

        <div className="loc-field">
          <span>Area</span>
          <FancySelect
            ariaLabel="Select area"
            searchable
            disabled={city === ALL_CITIES}
            value={area}
            placeholder={city === ALL_CITIES ? 'Select a city first' : 'All areas'}
            options={[
              { value: ALL_AREAS, label: city === ALL_CITIES ? 'Select a city first' : 'All areas' },
              ...areas.map((a) => ({ value: a, label: a })),
            ]}
            onChange={(v) => onChange({ state, city, area: v })}
          />
        </div>
      </div>

      {selectedPath && (
        <p className="loc-selected-path"><Icon name="pin" size={13} /> {selectedPath}</p>
      )}
    </div>
  );
}
