import { useCallback, useEffect, useRef, useState } from 'react';

// ── FlexCarousel ─────────────────────────────────────────────────────────────
// Curved, liquid-feel card carousel: the focused card stands tall in the
// centre while neighbours bend, tilt and twist away with exaggerated
// perspective. Reactive via click-to-focus, drag/swipe, wheel, keyboard,
// optional autoplay, and an intro "rise" entrance.
//
//   <FlexCarousel items={[{src, alt, title, subtitle, value}]}
//                 preset="liquid" intro="rise" cardHeight={0.5} gap={12}
//                  squeeze={0.2} focusOnClick captions fit="natural" radius={0}
//                  lensWidth={0.74} lensHeight={1.18} tilt={62} roundness={1}
//                  bend={0.34} reach={0.38} curl="twist" dispersion={0.45}
//                  liquid={0} followCursor={false} autoplay={false}
//                  interval={4} captureWheel onSelect={(item) => ...} />

const clampIndex = (i, n) => Math.max(0, Math.min(n - 1, i));

export default function FlexCarousel({
  items = [],
  preset = 'liquid',
  intro = 'rise',
  cardHeight = 0.5,
  gap = 12,
  squeeze = 0.2,
  focusOnClick = true,
  captions = true,
  fit = 'cover',
  radius = 0,
  lensWidth = 0.74,
  lensHeight = 1.18,
  tilt = 62,
  roundness = 1,
  bend = 0.34,
  reach = 0.38,
  curl = 'twist',
  dispersion = 0.45,
  liquid = 0,
  followCursor = false,
  autoplay = false,
  interval = 4,
  captureWheel = false,
  onSelect,
  onChange,
  ariaLabel = 'Service carousel',
}) {
  const n = items.length;
  const [active, setActive] = useState(0);
  const [dims, setDims] = useState({ w: 1000, h: 520 });
  const [risen, setRisen] = useState(intro !== 'rise');
  const [dragX, setDragX] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  const rootRef = useRef(null);
  const dragRef = useRef(null);
  const dragEndRef = useRef(0);
  const wheelLockRef = useRef(0);
  const lastXRef = useRef(0);

  const goTo = useCallback((i, fire = true) => {
    if (!n) return;
    const next = clampIndex(i, n);
    setActive((prev) => {
      if (prev === next) return prev;
      if (fire) onChange?.(items[next], next);
      return next;
    });
  }, [items, n, onChange]);

  // Arrows / keyboard / drag wrap around the ends (wheel stays clamped so
  // the page can always be scrolled past the carousel).
  const step = useCallback((dir) => {
    if (n < 2) return;
    goTo(((active + dir) % n + n) % n);
  }, [active, goTo, n]);

  // Measure container for fluid card sizing
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const update = () => setDims({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    window.addEventListener('resize', update);
    return () => { ro?.disconnect(); window.removeEventListener('resize', update); };
  }, []);

  // Intro rise entrance
  useEffect(() => {
    if (intro !== 'rise') return undefined;
    const t = setTimeout(() => setRisen(true), 80);
    return () => clearTimeout(t);
  }, [intro]);

  // Autoplay (pauses while hovered/dragging)
  useEffect(() => {
    if (!autoplay || n < 2 || hovered || dragRef.current) return undefined;
    const t = setInterval(() => setActive((a) => {
      const next = a + 1 >= n ? 0 : a + 1;
      onChange?.(items[next], next);
      return next;
    }), Math.max(1.5, interval) * 1000);
    return () => clearInterval(t);
  }, [autoplay, interval, hovered, items, n, onChange]);

  // Wheel navigation — captured only while a step in that direction is possible,
  // so the page can always be scrolled past the ends of the carousel.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !captureWheel || n < 2) return undefined;
    const onWheel = (e) => {
      const now = Date.now();
      if (now - wheelLockRef.current < 450) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta) return;
      const dir = delta > 0 ? 1 : -1;
      if (dir > 0 && active >= n - 1) return;
      if (dir < 0 && active <= 0) return;
      e.preventDefault();
      wheelLockRef.current = now;
      goTo(active + dir);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [captureWheel, active, n, goTo]);

  const dragCleanupRef = useRef(null);

  // Drag tracking uses window listeners — NOT setPointerCapture on the root.
  // (Capturing to the root retargets the ensuing click to the root, so card
  // and arrow button onClick handlers would never fire.)
  const onPointerDown = (e) => {
    if (e.target.closest('.flex-carousel-arrow, .flex-carousel-reset')) return;
    dragRef.current = { startX: e.clientX, moved: false };
    lastXRef.current = e.clientX;
    const move = (ev) => {
      if (!dragRef.current) return;
      lastXRef.current = ev.clientX;
      const dx = ev.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 6) dragRef.current.moved = true;
      setDragX(dx);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      dragCleanupRef.current = null;
      const d = dragRef.current;
      dragRef.current = null;
      setDragX(0);
      if (!d?.moved) return;
      dragEndRef.current = Date.now(); // suppress the click that follows a drag
      if (d.startX - lastXRef.current > 55) step(1);
      else if (lastXRef.current - d.startX > 55) step(-1);
    };
    dragCleanupRef.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const onPointerMove = (e) => {
    if (!followCursor) return;
    const r = rootRef.current?.getBoundingClientRect();
    if (r) setCursor({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };
  const onPointerCancel = () => {
    dragCleanupRef.current?.();
    dragCleanupRef.current = null;
    dragRef.current = null;
    setDragX(0);
  };

  const handleCardClick = (item, i, d) => {
    if (Date.now() - dragEndRef.current < 300) return;
    if (dragRef.current?.moved || Math.abs(dragX) > 8) return;
    if (d !== 0 && focusOnClick) { goTo(i); return; }
    onSelect?.(item, i);
  };

  useEffect(() => () => dragCleanupRef.current?.(), []);

  const replayIntro = () => {
    setRisen(false);
    setActive(0);
    setTimeout(() => setRisen(true), 90);
  };

  if (!n) return null;

  const baseW = Math.min(380, Math.max(190, dims.w * (dims.w < 640 ? 0.56 : 0.27)));
  const baseH = (cardHeight <= 1 ? dims.h * cardHeight : cardHeight);
  const stepX = baseW * (0.55 + dispersion * 0.45 + reach * 0.35) + gap;
  const tiltDeg = tilt * 0.18;
  const liquidShift = liquid * 14;

  const cardStyle = (i) => {
    let d = ((i - active) % n + n) % n;
    if (d > n / 2) d -= n;
    const ad = Math.abs(d);
    const center = d === 0;
    const w = baseW * (center ? 1 + (1 - lensWidth) * 0.7 : 1 - ad * 0.05);
    const h = baseH * (center ? lensHeight : 1 - ad * 0.09);
    const x = d * stepX + dragX * (1 - ad * 0.12) + (followCursor ? cursor.x * 18 * (center ? 1 : -0.4) : 0);
    const arc = Math.pow(ad, 1.25) * bend * 110 + (curl === 'twist' ? ad * 22 : ad * 10);
    const y = arc - (center ? 14 : 0) + (risen ? 0 : 46) + (followCursor ? cursor.y * 10 : 0);
    const rotateY = -d * tiltDeg;
    const rotateZ = curl === 'twist' ? d * 3.2 : d * -2;
    const skewY = curl === 'twist' ? d * 1.6 : 0;
    const scaleX = center ? 1 : 1 - squeeze * 0.35;
    return {
      d,
      style: {
        width: w,
        height: Math.max(150, h),
        transform: `translate(-50%, -54%) translateX(${x}px) translateY(${y + (center ? liquidShift * Math.sin(i) : 0)}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) skewY(${skewY}deg) scaleX(${scaleX})`,
        opacity: !risen ? 0 : ad <= 2 ? 1 - ad * 0.18 : 0,
        zIndex: 20 - ad * 2,
        filter: center ? 'brightness(1.02) saturate(1.05)' : `brightness(${0.82 - ad * 0.1}) saturate(0.9)`,
        borderRadius: radius,
        transitionDelay: risen ? '0ms' : `${ad * 70}ms`,
        pointerEvents: ad <= 2 ? 'auto' : 'none',
      },
    };
  };

  const activeItem = items[active];

  return (
    <div
      ref={rootRef}
      className="flex-carousel"
      role="region"
      aria-label={ariaLabel}
      aria-roledescription="carousel"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setCursor({ x: 0, y: 0 }); }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerCancel={onPointerCancel}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
        if (e.key === 'Home') { e.preventDefault(); goTo(0); }
        if (e.key === 'End') { e.preventDefault(); goTo(n - 1); }
        if (e.key === 'Enter' && activeItem) onSelect?.(activeItem, active);
      }}
    >
      <div className="flex-carousel-stage">
        {items.map((item, i) => {
          const { d, style } = cardStyle(i);
          const isActive = d === 0;
          return (
            <button
              key={item.value ?? item.title ?? i}
              type="button"
              className={`flex-carousel-card ${isActive ? 'is-active' : ''}`}
              style={style}
              aria-label={isActive ? `${item.title} — activate to explore` : `Focus ${item.title}`}
              aria-current={isActive || undefined}
              tabIndex={-1}
              onClick={() => handleCardClick(item, i, d)}
            >
              <img src={item.src} alt={item.alt || item.title} loading={Math.abs(i) < 3 ? 'eager' : 'lazy'} draggable={false} style={{ objectFit: fit === 'natural' ? 'cover' : fit }} />
              <span className="flex-carousel-sheen" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <button type="button" className="flex-carousel-reset" onClick={replayIntro} aria-label="Restart carousel" title="Restart">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></svg>
      </button>

      <button type="button" className="flex-carousel-arrow prev" onClick={() => step(-1)} aria-label="Previous service">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="15 18 9 12 15 6" /></svg>
      </button>
      <button type="button" className="flex-carousel-arrow next" onClick={() => step(1)} aria-label="Next service">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
      </button>

      {captions && activeItem && (
        <div className="flex-carousel-caption" aria-live="polite">
          <strong>{activeItem.title}</strong>
          {activeItem.subtitle && <small>{activeItem.subtitle}</small>}
          <span className="flex-carousel-count">{String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
        </div>
      )}
    </div>
  );
}
