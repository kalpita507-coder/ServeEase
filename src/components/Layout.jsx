import { useEffect, useRef, useState } from 'react';
import JellyRadio from './JellyRadio.jsx';
import JellyButton from './JellyButton.jsx';
import LetterSwap from './LetterSwap.jsx';

// ── Inline SVG icon set (stroke style, 24×24) ────────────────────────────────
const PATHS = {
  zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
  droplet: <path d="M12 2.7s6.5 7 6.5 11.1a6.5 6.5 0 1 1-13 0C5.5 9.7 12 2.7 12 2.7z" />,
  sparkles: <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15zM5 16l.7 1.8L7.5 18.5l-1.8.7L5 21l-.7-1.8-1.8-.7 1.8-.7L5 16z" />,
  wrench: <path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z" />,
  brush: <path d="M9.06 11.9 3.5 17.5a2.1 2.1 0 1 0 3 3l5.6-5.6M14 4l6 6-8.5 8.5c-1 .3-2.5-.5-3-1.5-.5-1-.2-2.5.5-3L14 4z" />,
  hammer: <path d="m15 12-4-4 6.5-6.5 4 4L15 12zm-2 2-9 9-3-3 4.5-4.5M17 1l6 6M7 14l3 3" />,
  search: <><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.5" y2="16.5" /></>,
  star: <polygon points="12 2 15.1 8.6 22 9.3 16.9 14 18.2 21 12 17.3 5.8 21 7.1 14 2 9.3 8.9 8.6 12 2" />,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" /><circle cx="12" cy="10" r="3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
  bell: <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 21a2 2 0 0 0 3.4 0" />,
  check: <polyline points="20 6 9 17 4 12" />,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  shield: <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z" />,
  user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  menu: <><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></>,
  chevD: <polyline points="6 9 12 15 18 9" />,
  chevL: <polyline points="15 18 9 12 15 6" />,
  chevR: <polyline points="9 18 15 12 9 6" />,
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
  brief: <><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  alert: <><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="13" /><line x1="12" y1="16.5" x2="12" y2="16.51" /></>,
  rupee: <><line x1="6" y1="3" x2="18" y2="3" /><line x1="6" y1="8" x2="18" y2="8" /><path d="M6 3c6 0 9 2.3 9 6s-3 6-9 6l7 6" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
  arrowR: <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z" />,
  trash: <><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
  edit: <><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></>,
  flag: <path d="M4 22V4c4-2 8 2 12 0v10c-4 2-8-2-12 0" />,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
};

export function Icon({ name, size = 18, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name] || PATHS.grid}
    </svg>
  );
}

export function Stars({ value = 0, size = 14, interactive = false, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => {
        const filled = (hover || value) >= s;
        return (
          <button
            key={s}
            type="button"
            className={`star-btn ${filled ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
            disabled={!interactive}
            onMouseEnter={() => interactive && setHover(s)}
            onMouseLeave={() => interactive && setHover(0)}
            onClick={() => interactive && onRate && onRate(s)}
            aria-label={`Rate ${s}`}
          >
            <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#f5a623' : 'none'} stroke={filled ? '#f5a623' : '#c3ced4'} strokeWidth="1.8">
              <polygon points="12 2 15.1 8.6 22 9.3 16.9 14 18.2 21 12 17.3 5.8 21 7.1 14 2 9.3 8.9 8.6 12 2" />
            </svg>
          </button>
        );
      })}
    </span>
  );
}

export function StatusPill({ status }) {
  const key = status.toLowerCase().replace(' ', '-');
  return <span className={`pill pill-${key}`}>{status}</span>;
}

export function Avatar({ name = '?', src, size = 44 }) {
  if (src) return <img className="avatar-img" src={src} alt={name} style={{ width: size, height: size }} loading="lazy" />;
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return <span className="avatar-fallback" style={{ width: size, height: size, fontSize: size * 0.38 }}>{initials}</span>;
}

export function Logo({ onClick, light = false }) {
  return (
    <button type="button" className={`logo ${light ? 'logo-light' : ''}`} onClick={onClick} aria-label="ServeEase home">
      <span className="logo-mark"><Icon name="wrench" size={18} /></span>
      <LetterSwap segments={[{ text: 'Serve' }, { text: 'Ease', className: 'logo-accent' }]} />
    </button>
  );
}

const ROLE_DASH = { customer: 'customer', provider: 'providerDash', admin: 'admin' };

export function Navbar({ user, view, go, notifications, onLogout, onReadAll, goHow, theme = 'light', onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const close = (e) => { if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const [howActive, setHowActive] = useState(false);
  const nav = (v) => { setOpen(false); setHowActive(false); go(v); };

  // Menu-bar jelly radio: Home / Find Services / How it works
  const routeValue = view === 'home' ? 'home'
    : (view.startsWith('discover') || view.startsWith('provider:')) ? 'discover' : '';
  const menuValue = howActive ? 'how' : routeValue;
  const onMenuChange = (value) => {
    if (value === 'how') { setHowActive(true); setOpen(false); goHow(); return; }
    nav(value);
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Logo onClick={() => nav('home')} />
        <div className="nav-jelly">
          <JellyRadio
            items={[
              { value: 'home', label: 'Home' },
              { value: 'discover', label: 'Find Services' },
              { value: 'how', label: 'How it works' },
            ]}
            value={menuValue || undefined}
            defaultValue="home"
            onChange={onMenuChange}
            chipColor={theme === 'dark' ? '#1b2a3f' : '#edf3f5'}
            activeColor={theme === 'dark' ? '#f2f7fb' : '#0e2a3d'}
            textColor={theme === 'dark' ? '#c7d6e2' : '#33505f'}
            activeTextColor={theme === 'dark' ? '#0e2a3d' : '#ffffff'}
            size="sm"
            gap={6}
            radius={999}
            swell={0.2}
            barge={6}
            shrink={0.05}
            jelly={1}
            bounce={0.25}
            stagger={22}
            stiffness={580}
          />
        </div>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <button className={view === 'home' ? 'active' : ''} onClick={() => nav('home')}>Home</button>
          <button className={view.startsWith('discover') || view.startsWith('provider:') ? 'active' : ''} onClick={() => nav('discover')}>Find Services</button>
          <button onClick={() => { setOpen(false); goHow(); }}>How it works</button>
          {!user && <button onClick={() => nav('register-provider')}>Become a Provider</button>}
          <div className="nav-mobile-auth">
            {user ? (
              <>
                <button onClick={() => nav(ROLE_DASH[user.role])}>My Dashboard</button>
                <button onClick={() => { onLogout(); setOpen(false); }}>Log out</button>
              </>
            ) : (
              <>
                <button onClick={() => nav('login')}>Log in</button>
                <JellyButton type="button" className="btn btn-primary btn-sm" onClick={() => nav('register')}>Sign up free</JellyButton>
              </>
            )}
          </div>
        </nav>

        <div className="nav-actions">
          <JellyButton
            type="button"
            className="icon-btn bordered theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </JellyButton>
          {user ? (
            <>
              <div className="bell-wrap" ref={bellRef}>
                <button className="icon-btn" onClick={() => setBellOpen((b) => !b)} aria-label="Notifications">
                  <Icon name="bell" size={20} />
                  {unread > 0 && <span className="bell-badge">{unread}</span>}
                </button>
                {bellOpen && (
                  <div className="bell-dropdown">
                    <div className="bell-head">
                      <strong>Notifications</strong>
                      {unread > 0 && <button className="link-btn" onClick={onReadAll}>Mark all read</button>}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="bell-empty">No notifications yet. Booking updates will appear here.</p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div key={n.id} className={`bell-item ${n.read ? '' : 'unread'}`}>
                          <p>{n.text}</p>
                          <small>{n.at}</small>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
              <button className="btn btn-ghost btn-sm nav-dash-btn" onClick={() => nav(ROLE_DASH[user.role])}>
                <Icon name="grid" size={16} /> Dashboard
              </button>
              <div className="nav-user">
                <Avatar name={user.name} size={36} />
                <div className="nav-user-meta">
                  <span className="nav-user-name">{user.name.split(' ')[0]}</span>
                  <span className="nav-user-role">{user.role}</span>
                </div>
                <button className="icon-btn" onClick={onLogout} aria-label="Log out" title="Log out"><Icon name="logout" size={18} /></button>
              </div>
            </>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm hide-lg" onClick={() => nav('register-provider')}>Become a Provider</button>
              <JellyButton type="button" className="btn btn-ghost btn-sm hide-sm" onClick={() => nav('login')}>Log in</JellyButton>
              <JellyButton type="button" className="btn btn-primary btn-sm hide-sm" onClick={() => nav('register')}>Sign up free</JellyButton>
            </>
          )}
          <button className="icon-btn nav-burger" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <Icon name={open ? 'x' : 'menu'} size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer({ go }) {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo light onClick={() => go('home')} />
          <p className="footer-about">Discover • Book • Track • Review. One connected platform linking customers with trusted local electricians, plumbers, cleaners and appliance technicians.</p>
          <p className="footer-tag">Pay after service • Verified providers • Fixed appointment slots</p>
        </div>
        <div>
          <h4>Customers</h4>
          <button onClick={() => go('discover')}>Find a service</button>
          <button onClick={() => go('customer')}>My bookings</button>
          <button onClick={() => go('register')}>Create account</button>
        </div>
        <div>
          <h4>Providers</h4>
          <button onClick={() => go('register-provider')}>Join as a provider</button>
          <button onClick={() => go('providerDash')}>Provider dashboard</button>
          <button onClick={() => go('login')}>Provider login</button>
        </div>
        <div>
          <h4>Company</h4>
          <button onClick={() => go('home')}>How it works</button>
          <button onClick={() => go('discover')}>Browse categories</button>
          <button onClick={() => go('admin')}>Admin console</button>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 ServeEase — DevNest.code Fullstack Internship project</span>
        <span>React • Tailwind-ready API-first frontend • Node.js / Express • PostgreSQL or MongoDB • JWT</span>
      </div>
    </footer>
  );
}

export function EmptyState({ icon = 'search', title, text, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name={icon} size={28} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      {actionLabel && <button className="btn btn-primary" onClick={onAction}>{actionLabel}</button>}
    </div>
  );
}

export function FieldError({ children }) {
  return children ? <p className="field-error"><Icon name="alert" size={13} /> {children}</p> : null;
}
