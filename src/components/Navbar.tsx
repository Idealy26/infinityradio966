import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import logo from '../assets/Infinity.jpeg';

const links = [
  { to: '/', label: 'Accueil' },
  { to: '/live', label: 'En Direct' },
  { to: '/actualites', label: 'Actualités' },
  { to: '/emissions', label: 'Émissions' },
  { to: '/a-propos', label: 'À propos' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--navbar-h)',
        zIndex: 100,
        transition: 'background 0.3s, border-color 0.3s, backdrop-filter 0.3s',
        background: scrolled
          ? 'rgba(10,10,15,0.85)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
      }}
    >
      <div
        className="container"
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        {/* Logo */}
        <NavLink
          to="/"
          style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              boxShadow: '0 0 0 2px rgba(255,77,109,0.3), 0 4px 12px rgba(0,0,0,0.2)',
              transition: 'all 0.3s',
              animation: 'pulse 2s infinite',
            }}
          >
            <img 
              src={logo} 
              alt="Infinity Radio Logo" 
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>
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
            Infinity Radio
          </span>
        </NavLink>

        {/* Desktop Nav */}
        <nav style={{ display: 'flex', gap: 4, alignItems: 'center' }} className="desktop-nav">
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
                border: isActive ? '1px solid rgba(255,77,109,0.3)' : '1px solid transparent',
                transition: 'all 0.2s',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* CTA + burger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <a
            href="/live"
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
              letterSpacing: '0.01em',
            }}
            className="desktop-nav"
          >
            <span className="live-dot" />
            LIVE
          </a>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="burger-btn"
            aria-label="Menu"
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--bg-card)',
              display: 'none',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 18, height: 1.5, background: '#fff', borderRadius: 1, transition: '0.2s', transform: menuOpen ? 'rotate(45deg) translateY(6.5px)' : 'none', display: 'block' }} />
            <span style={{ width: 18, height: 1.5, background: '#fff', borderRadius: 1, transition: '0.2s', opacity: menuOpen ? 0 : 1, display: 'block' }} />
            <span style={{ width: 18, height: 1.5, background: '#fff', borderRadius: 1, transition: '0.2s', transform: menuOpen ? 'rotate(-45deg) translateY(-6.5px)' : 'none', display: 'block' }} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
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
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .burger-btn { display: flex !important; }
        }
        
        .live-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          background-color: #fff;
          border-radius: 50%;
          animation: livePulse 1.5s infinite;
        }
        
        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(255,77,109,0.4);
          }
          50% {
            box-shadow: 0 0 0 4px rgba(255,77,109,0.2);
          }
        }
        
        @keyframes livePulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.2);
          }
        }
      `}</style>
    </header>
  );
}