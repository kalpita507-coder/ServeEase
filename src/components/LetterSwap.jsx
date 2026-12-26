// ── LetterSwap (3D letter flip on hover) ─────────────────────────────────────
// Each glyph has a front face and a back face stacked in 3D. On hover (or
// focus-within / active) the front flips away rotateX(-90deg) while the back
// flips in, staggered letter-by-letter for a rolling wave effect.
//
//   <LetterSwap text="ServeEase" />
//   <LetterSwap segments={[{ text: 'Serve' }, { text: 'Ease', className: 'logo-accent' }]} />

export default function LetterSwap({ text, segments, className = '', stagger = 35 }) {
  const segs = segments || [{ text: text || '' }];
  const flat = segs.flatMap((s) => [...s.text].map((ch) => ({ ch, cls: s.className || '' })));
  const label = segs.map((s) => s.text).join('');

  let idx = 0;
  return (
    <span className={`letter-swap ${className}`} role="img" aria-label={label}>
      {segs.map((seg, si) => (
        <span key={si} className={seg.className || ''} aria-hidden="true">
          {[...seg.text].map((ch, ci) => {
            const delay = `${idx++ * stagger}ms`;
            if (ch === ' ') return <span key={ci} className="ls-letter ls-space">&nbsp;</span>;
            return (
              <span key={ci} className="ls-letter">
                <span className="ls-face ls-front" style={{ transitionDelay: delay }}>{ch}</span>
                <span className="ls-face ls-back" style={{ transitionDelay: delay }}>{ch}</span>
              </span>
            );
          })}
        </span>
      ))}
      {flat.length === 0 && label}
    </span>
  );
}
