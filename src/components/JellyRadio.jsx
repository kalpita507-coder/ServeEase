import { useLayoutEffect, useRef, useState } from 'react';

// ── JellyRadio ───────────────────────────────────────────────────────────────
// Animated segmented radio pills with a springy "jelly" active pill.
// Each item swells when active, neighbours shrink and get barged aside,
// and transitions stagger outward from the newly selected item.
//
//   <JellyRadio items="levels" defaultValue="Medium" />
//   <JellyRadio items={[{ value:'grid', label:'Grid', icon:<Icon/> }]} defaultValue="grid" />

const LEVELS = ['Off', 'Low', 'Medium', 'High', 'Max'].map((v) => ({ value: v, label: v }));

const SIZES = {
  sm: { fontSize: 13, padY: 7, padX: 14, minHeight: 32 },
  md: { fontSize: 14, padY: 10, padX: 19, minHeight: 40 },
  lg: { fontSize: 15, padY: 13, padX: 25, minHeight: 48 },
};

const normalize = (items) => {
  if (items === 'levels') return LEVELS;
  if (typeof items === 'string') return [{ value: items, label: items }];
  return (items || []).map((it) =>
    typeof it === 'string' ? { value: it, label: it } : it);
};

export default function JellyRadio({
  items = [],
  value,
  defaultValue,
  onChange,
  disabled = false,
  chipColor = '#1c1c1e',
  activeColor = '#f5f5f5',
  textColor = '#f5f5f5',
  activeTextColor = '#18181b',
  size = 'md',
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
}) {
  const list = normalize(items);
  const firstEnabled = list.find((i) => !i.disabled)?.value;
  const controlled = value !== undefined;

  const [internal, setInternal] = useState(defaultValue ?? firstEnabled);
  const activeValue = controlled ? value : internal;
  const activeIndex = list.findIndex((i) => i.value === activeValue);

  const wrapRef = useRef(null);
  const btnRefs = useRef([]);
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0, visible: false });

  const sz = SIZES[size] || SIZES.md;
  // Spring feel → CSS overshoot curve. Higher stiffness/jelly = snappier, bouncier.
  const overshoot = 1.2 + bounce * 2 + jelly * 0.5;
  const duration = Math.max(220, Math.min(520, 900 - stiffness * 0.5));
  const springCurve = `cubic-bezier(0.34, ${overshoot.toFixed(2)}, 0.4, 1)`;

  const measure = () => {
    const btn = btnRefs.current[activeIndex];
    if (!btn || activeIndex < 0) {
      setPill((p) => (p.visible ? { ...p, visible: false } : p));
      return;
    }
    const extraW = btn.offsetWidth * swell * 0.7;
    const extraH = btn.offsetHeight * swell * 0.55;
    const next = {
      x: btn.offsetLeft - extraW / 2,
      y: btn.offsetTop - extraH / 2,
      w: btn.offsetWidth + extraW,
      h: btn.offsetHeight + extraH,
      visible: true,
    };
    // Equality guard: never return a fresh object for identical measurements,
    // otherwise the layout effect re-runs forever (Maximum update depth error).
    setPill((p) => (p.visible === next.visible && p.x === next.x && p.y === next.y && p.w === next.w && p.h === next.h ? p : next));
  };

  useLayoutEffect(measure);
  useLayoutEffect(() => {
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, list.length]);

  const select = (item, index) => {
    if (disabled || item.disabled || item.value === activeValue) {
      if (item.value === activeValue) onChange?.(item.value, index);
      return;
    }
    if (!controlled) setInternal(item.value);
    onChange?.(item.value, index);
  };

  return (
    <div
      ref={wrapRef}
      className={`jelly-radio ${disabled ? 'jelly-disabled' : ''}`}
      role="radiogroup"
      aria-disabled={disabled || undefined}
      style={{ gap: `${gap}px` }}
    >
      <span
        className="jelly-radio-pill"
        aria-hidden="true"
        style={{
          width: pill.w,
          height: pill.h,
          opacity: pill.visible ? 1 : 0,
          background: activeColor,
          borderRadius: radius,
          transform: `translate(${pill.x}px, ${pill.y}px)`,
          transition: `transform ${duration}ms ${springCurve}, width ${duration}ms ${springCurve}, height ${duration}ms ${springCurve}, opacity 150ms ease`,
        }}
      />
      {list.map((item, i) => {
        const isActive = i === activeIndex;
        const dist = activeIndex < 0 ? 99 : Math.abs(i - activeIndex);
        const bargeX = !isActive && activeIndex >= 0
          ? Math.sign(i - activeIndex) * barge * (dist === 1 ? 1 : 0.35)
          : 0;
        const scale = isActive ? 1 + swell * 0.3 : Math.max(0.8, 1 - shrink * (dist === 1 ? 1 : 0.4));
        return (
          <button
            key={item.value ?? i}
            ref={(el) => { btnRefs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled || item.disabled}
            className={`jelly-radio-item ${isActive ? 'active' : ''} ${item.disabled ? 'item-disabled' : ''}`}
            onClick={() => select(item, i)}
            style={{
              background: isActive ? 'transparent' : chipColor,
              color: isActive ? activeTextColor : textColor,
              borderRadius: radius,
              fontSize: sz.fontSize,
              padding: `${sz.padY}px ${sz.padX}px`,
              minHeight: sz.minHeight,
              transform: `translateX(${bargeX}px) scale(${scale.toFixed(3)})`,
              transition: `transform ${duration}ms ${springCurve} ${Math.abs(i - activeIndex) * stagger}ms, color 180ms ease, background 180ms ease`,
              zIndex: isActive ? 2 : 1,
            }}
          >
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
