import { useCallback, useState } from 'react';

// ── JellyButton ──────────────────────────────────────────────────────────────
// Button with a jelly press: on pointer-down the button squashes and springs
// back, while the outline expands outward as a fading ring (like the
// "Get Started" glow-outline effect). Keyboard focus gets a clear,
// offset outline instead of the browser default.

export default function JellyButton({ children, className = '', disabled, onPointerDown, ...rest }) {
  const [rings, setRings] = useState([]);
  const [pressed, setPressed] = useState(false);

  const spawn = useCallback((e) => {
    onPointerDown?.(e);
    if (disabled) return;
    const id = Date.now() + Math.random();
    setRings((r) => [...r.slice(-2), id]);
    setPressed(true);
    setTimeout(() => setRings((r) => r.filter((x) => x !== id)), 650);
    setTimeout(() => setPressed(false), 480);
  }, [disabled, onPointerDown]);

  return (
    <button
      {...rest}
      disabled={disabled}
      onPointerDown={spawn}
      className={`jelly-btn ${pressed ? 'jelly-pressed' : ''} ${className}`}
    >
      {rings.map((id) => (
        <span key={id} className="jelly-btn-ring" aria-hidden="true" />
      ))}
      {children}
    </button>
  );
}
