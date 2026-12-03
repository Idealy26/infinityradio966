import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../assets/Infinity.jpeg';
import { useSite } from '../context/site';

const links = [
  { to: '/', label: 'Accueil' },
  { to: '/live', label: 'En direct' },
  { to: '/actualites', label: 'Actualités' },
  { to: '/emissions', label: 'Émissions' },
  { to: '/a-propos', label: 'À propos' },
];

export default function Navbar() {
  const { settings } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const location = useLocation();
  // Le menu mobile se referme tout seul quand on change de page
  const menuOpen = openPath === location.pathname;

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--navbar-h)',
        zIndex: 100,
        transition: 'background 0.3s, border-color 0.3s',
        background: scrolled || menuOpen ? 'rgba(10,10,15,0.9)' : 'transparent',
        backdropFilter: scrolled || menuOpen ? 'blur(20px)' : 'none',
        borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
      }}
    >
      <div
        className="container"
        style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <img
            src={logo}
            alt=""
            width={44}
            height={44}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              objectFit: 'cover',
              boxShadow: '0 0 0 2px rgba(255,77,109,0.3), 0 4px 12px rgba(0,0,0,0.2)',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: '-0.03em',
              background: 'linear-gradient(135deg, #fff 40%, var(--accent))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {settings.radioName}
          </span>
        </Link>

        <nav className="desktop-only" aria-label="Navigation principale" style={{ display: 'flex', gap: 4 }}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              style={({ isActive }) => ({
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                fontSize: 14,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#fff' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-soft)' : 'transparent',
                border: `1px solid ${isActive ? 'rgba(255,77,109,0.3)' : 'transparent'}`,
                transition: 'all 0.2s',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <Link
            to="/live"
            className="desktop-only"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--accent)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <span className="live-dot white" />
            LIVE
          </Link>
          <button
            onClick={() => setOpenPath(menuOpen ? null : location.pathname)}
            className="burger-btn"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--bg-card)',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{
                  width: 18,
                  height: 1.5,
                  background: '#fff',
                  borderRadius: 1,
                  transition: '0.2s',
                  display: 'block',
                  opacity: menuOpen && i === 1 ? 0 : 1,
                  transform: menuOpen && i !== 1 ? `rotate(${i === 0 ? 45 : -45}deg) translateY(${i === 0 ? 6.5 : -6.5}px)` : 'none',
                }}
              />
            ))}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Navigation mobile"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'rgba(12,12,20,0.97)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--border)',
            padding: '12px 16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setOpenPath(null)}
              style={({ isActive }) => ({
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                fontSize: 15,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                background: isActive ? 'var(--accent-soft)' : 'transparent',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
