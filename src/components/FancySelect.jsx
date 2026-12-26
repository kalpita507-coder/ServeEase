import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Layout.jsx';

/**
 * Custom dropdown replacing native <select> popups: animated panel,
 * optional in-panel search, keyboard navigation, checkmark on selected.
 *
 * <FancySelect value={v} onChange={setV} options={[{value,label}]}
 *              placeholder="Select…" searchable ariaLabel="State" />
 */
export default function FancySelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select…',
  disabled = false,
  searchable = false,
  ariaLabel,
  variant = 'default', // 'default' | 'ghost' (borderless, inside another field)
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const selIdx = filtered.findIndex((o) => o.value === value);
    setHighlight(selIdx >= 0 ? selIdx : 0);
    if (searchable) setTimeout(() => searchRef.current?.focus(), 30);
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => { setHighlight(0); }, [query]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-i="${highlight}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [highlight, open]);

  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const choose = (opt) => {
    onChange?.(opt.value);
    setOpen(false);
    setQuery('');
  };

  const onKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      if (!filtered.length) return;
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      setHighlight((h) => ((h + dir) % filtered.length + filtered.length) % filtered.length);
    } else if (e.key === 'Enter' && open && filtered[highlight]) {
      e.preventDefault();
      choose(filtered[highlight]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className={`fancy-select fancy-${variant} ${open ? 'open' : ''} ${className}`} onKeyDown={onKeyDown}>
      <button
        type="button"
        className="fancy-trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((o) => !o)}
      >
        <span className={selected ? 'fancy-value' : 'fancy-placeholder'}>{selected ? selected.label : placeholder}</span>
        <span className="fancy-chev"><Icon name="chevD" size={16} /></span>
      </button>
      {open && (
        <div className="fancy-panel" role="listbox" aria-label={ariaLabel}>
          {searchable && (
            <div className="fancy-search">
              <Icon name="search" size={15} />
              <input
                ref={searchRef}
                value={query}
                placeholder={`Search ${ariaLabel || 'options'}…`}
                aria-label={`Search ${ariaLabel || 'options'}`}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          )}
          <div className="fancy-options" ref={listRef}>
            {filtered.length === 0 ? (
              <p className="fancy-empty">No matches for “{query}”</p>
            ) : filtered.map((opt, i) => (
              <button
                key={opt.value}
                type="button"
                role="option"
                data-i={i}
                aria-selected={opt.value === value}
                className={`fancy-option ${i === highlight ? 'highlight' : ''} ${opt.value === value ? 'selected' : ''}`}
                onMouseEnter={() => setHighlight(i)}
                onClick={() => choose(opt)}
              >
                <span className="fancy-option-label">{opt.label}</span>
                {opt.value === value && <span className="fancy-check"><Icon name="check" size={16} /></span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
