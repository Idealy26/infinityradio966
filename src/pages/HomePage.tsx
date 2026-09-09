import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { stations, news, shows } from '../data';
import StationCard from '../components/StationCard';
import NewsCard from '../components/NewsCard';
import ShowCard from '../components/ShowCard';
import { usePlayerContext } from '../App';

// 💡 Importez votre logo ici. 
// Ajustez le chemin ('../assets/...') si votre fichier HomePage.tsx est dans un sous-dossier différent.
import logoInfinity from '../assets/Infinity.jpeg';

function useTime() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function HomePage() {
  const time = useTime();
  const { currentStation, isPlaying, play } = usePlayerContext();
  const featuredStation = stations[0];

  // ── États pour l'écran de chargement ──
  const [isLoading, setIsLoading] = useState(true);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Durée du chargement simulé (ex: 2.5 secondes)
    const loadTimer = setTimeout(() => {
      setIsFading(true); // Déclenche le fondu de sortie
      // Attend la fin de la transition CSS (0.6s) avant de retirer le composant du DOM
      const fadeTimer = setTimeout(() => {
        setIsLoading(false);
      }, 600);
      return () => clearTimeout(fadeTimer);
    }, 2500);

    return () => clearTimeout(loadTimer);
  }, []);

  const timeStr = time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  // ── Écran de chargement ──
  if (isLoading) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'var(--bg-primary, #0a0a0a)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          opacity: isFading ? 0 : 1,
          transition: 'opacity 0.6s ease-out',
          pointerEvents: isFading ? 'none' : 'auto',
        }}
      >
        {/* Votre logo Infinity.jpeg */}
        <div style={{ animation: 'pulse 2s ease-in-out infinite', textAlign: 'center' }}>
          <img 
            src={logoInfinity} 
            alt="Infinity Radio Logo" 
            style={{ 
              width: 120, 
              height: 120, 
              objectFit: 'contain', 
              borderRadius: '50%', // Optionnel : rend le logo rond s'il est carré
              boxShadow: '0 0 30px rgba(255, 77, 109, 0.3)' // Petit effet de lueur autour du logo
            }} 
          />
          <h1
            style={{
              color: 'var(--text-primary, #ffffff)',
              fontSize: '28px',
              fontWeight: 800,
              marginTop: '24px',
              letterSpacing: '-0.04em',
              fontFamily: 'var(--font-display, inherit)',
            }}
          >
            INFINITY RADIO
          </h1>
          <p style={{ color: 'var(--text-secondary, #888888)', fontSize: '14px', marginTop: '4px', fontWeight: 500 }}>
            96.6 FM
          </p>
        </div>

        {/* Indicateur de chargement animé (barres de son) */}
        <div style={{ marginTop: '48px', display: 'flex', gap: '6px', alignItems: 'flex-end', height: '24px' }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                width: '6px',
                borderRadius: '4px',
                background: 'var(--accent, #ff4d6d)',
                animation: `sound-bar 1s ease-in-out infinite`,
                animationDelay: `${i * 0.15}s`,
                height: '100%',
              }}
            />
          ))}
        </div>

        <style>{`
          @keyframes sound-bar {
            0%, 100% { transform: scaleY(0.3); opacity: 0.5; }
            50% { transform: scaleY(1); opacity: 1; }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `}</style>
      </div>
    );
  }

  // ── Contenu principal de la HomePage (inchangé) ──
  return (
    <div style={{ overflowX: 'hidden' }}>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section
        style={{
          minHeight: '92vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          padding: '60px 0 80px',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1.1fr) minmax(0,0.9fr)',
              gap: 60,
              alignItems: 'center',
            }}
            className="hero-grid"
          >
            {/* Left */}
            <div className="fade-up">
              {/* Title */}
              <h1
                style={{
                  fontSize: 'clamp(42px, 6vw, 80px)',
                  fontWeight: 800,
                  lineHeight: 1.05,
                  letterSpacing: '-0.04em',
                  marginBottom: 20,
                }}
              >
                Votre radio,{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  partout,
                </span>
                <br />
                tout le temps.
              </h1>

              <p
                style={{
                  fontSize: 17,
                  color: 'var(--text-secondary)',
                  lineHeight: 1.7,
                  maxWidth: 480,
                  marginBottom: 36,
                }}
              >
                Émissions exclusives, actualités en temps réel et musique non-stop.
                Infinity Radio 96.6 FM vous connecte à ce qui compte vraiment.
              </p>

              {/* CTAs */}
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 48 }}>
                <button
                  onClick={() => play(featuredStation)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 28px',
                    borderRadius: 'var(--radius-full)',
                    background: 'linear-gradient(135deg, var(--accent), #C2184E)',
                    color: '#fff',
                    fontSize: 15,
                    fontWeight: 600,
                    boxShadow: '0 8px 30px rgba(255,77,109,0.35)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(255,77,109,0.45)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = '';
                    e.currentTarget.style.boxShadow = '0 8px 30px rgba(255,77,109,0.35)';
                  }}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M8 5.14v14l11-7-11-7z" />
                  </svg>
                  Écouter maintenant
                </button>
                <Link
                  to="/emissions"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '14px 28px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    fontSize: 15,
                    fontWeight: 500,
                    transition: 'border-color 0.2s, background 0.2s',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-hover)';
                    (e.currentTarget as HTMLElement).style.background = 'var(--bg-card-hover)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                    (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)';
                  }}
                >
                  Voir les émissions
                </Link>
              </div>
            </div>

            {/* Right – featured station card */}
            <div style={{ animation: 'fade-up 0.6s 0.15s ease both' }}>
              <div
                style={{
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  overflow: 'hidden',
                  boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
                  position: 'relative',
                }}
              >
                {/* Clock strip */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                    padding: '16px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 36,
                        fontWeight: 800,
                        letterSpacing: '-0.04em',
                        color: '#fff',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {timeStr}
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', textTransform: 'capitalize', marginTop: 2 }}>
                      {dateStr}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[16, 22, 14, 26, 18, 20, 12].map((h, i) => (
                      <div
                        key={i}
                        style={{
                          width: 3,
                          background: 'rgba(255,255,255,0.7)',
                          borderRadius: 2,
                          height: isPlaying && currentStation?.id === featuredStation.id ? h : 8,
                          transition: 'height 0.3s',
                          animation: isPlaying && currentStation?.id === featuredStation.id
                            ? `bar-bounce ${0.6 + i * 0.08}s ease-in-out infinite`
                            : 'none',
                          animationDelay: `${i * 0.06}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Station info */}
                <div style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 }}>
                    <img
                      src={featuredStation.coverImage}
                      alt={featuredStation.name}
                      style={{ width: 60, height: 60, borderRadius: 12, objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
                        {featuredStation.name}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>
                        {featuredStation.currentShow}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                        <span className="live-dot" />
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {featuredStation.listeners.toLocaleString()} auditeurs
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => play(featuredStation)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: 'var(--radius-md)',
                      background:
                        currentStation?.id === featuredStation.id && isPlaying
                          ? 'var(--bg-card-hover)'
                          : `linear-gradient(135deg, ${featuredStation.color}, ${featuredStation.color}CC)`,
                      color: '#fff',
                      fontWeight: 600,
                      fontSize: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'opacity 0.2s',
                      border: '1px solid var(--border)',
                      cursor: 'pointer',
                    }}
                  >
                    {currentStation?.id === featuredStation.id && isPlaying ? (
                      <>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                        </svg>
                        En écoute…
                      </>
                    ) : (
                      <>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                          <path d="M8 5.14v14l11-7-11-7z" />
                        </svg>
                        Écouter {featuredStation.name}
                      </>
                    )}
                  </button>
                </div>

                {/* Mini schedule */}
                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    padding: '14px 24px',
                    display: 'flex',
                    gap: 16,
                    overflowX: 'auto',
                  }}
                >
                  {['06h', '09h', '12h', '15h', '18h', '21h'].map((h) => (
                    <div key={h} style={{ flexShrink: 0, textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{h}</div>
                      <div
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: '50%',
                          background: h === '09h' ? 'var(--accent)' : 'var(--border-hover)',
                          margin: '5px auto',
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes bar-bounce { 0%,100%{transform:scaleY(0.3)} 50%{transform:scaleY(1)} }
          @keyframes fade-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
          .fade-up { animation: fade-up 0.6s ease both; }
          @media(max-width:900px){ .hero-grid{ grid-template-columns:1fr !important; } }
        `}</style>
      </section>

      {/* ── SHOWS ────────────────────────────────────────────── */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <SectionHeader
            tag="Émissions"
            title="Nos émissions phares"
            desc="Des programmes de qualité animés par les meilleures voix."
            linkTo="/emissions"
            linkLabel="Toutes les émissions"
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {shows.slice(0, 4).map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </div>
        </div>
      </section>

      {/* ── NEWS ─────────────────────────────────────────────── */}
      <section style={{ padding: '80px 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <SectionHeader
            tag="Actualités"
            title="Les dernières nouvelles"
            desc="L'essentiel de l'actualité nationale et internationale."
            linkTo="/actualites"
            linkLabel="Toutes les actus"
          />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 20,
            }}
          >
            {news.slice(0, 3).map((item) => (
              <NewsCard key={item.id} news={item} />
            ))}
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER CTA ───────────────────────────────────── */}
      <section style={{ padding: '100px 0' }}>
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, var(--accent-soft), var(--accent-2-soft))',
              border: '1px solid rgba(255,77,109,0.2)',
              borderRadius: 'var(--radius-lg)',
              padding: '60px 40px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -60,
                right: -60,
                width: 240,
                height: 240,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(123,97,255,0.15), transparent)',
                pointerEvents: 'none',
              }}
            />
            <div style={{ fontSize: 40, marginBottom: 16 }}>📻</div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(24px, 4vw, 40px)',
                fontWeight: 800,
                marginBottom: 12,
              }}
            >
              Ne ratez aucune émission
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32, maxWidth: 460, margin: '0 auto 32px' }}>
              Recevez la grille des programmes et les actualités radio directement dans votre boîte mail.
            </p>
            <div
              style={{
                display: 'flex',
                gap: 10,
                maxWidth: 440,
                margin: '0 auto',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <input
                type="email"
                placeholder="votre@email.com"
                style={{
                  flex: 1,
                  minWidth: 200,
                  padding: '12px 18px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  fontSize: 14,
                  outline: 'none',
                }}
              />
              <button
                style={{
                  padding: '12px 24px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--accent)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                S'abonner
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  tag,
  title,
  desc,
  linkTo,
  linkLabel,
}: {
  tag: string;
  title: string;
  desc: string;
  linkTo: string;
  linkLabel: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 32,
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: 'var(--accent)',
            textTransform: 'uppercase',
            marginBottom: 8,
            display: 'block',
          }}
        >
          {tag}
        </span>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(24px, 3vw, 36px)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            marginBottom: 8,
          }}
        >
          {title}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 500 }}>{desc}</p>
      </div>
      <Link
        to={linkTo}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--accent)',
          border: '1px solid rgba(255,77,109,0.3)',
          padding: '8px 16px',
          borderRadius: 'var(--radius-full)',
          transition: 'background 0.2s',
          whiteSpace: 'nowrap',
          textDecoration: 'none',
        }}
        onMouseEnter={(e) =>
          ((e.currentTarget as HTMLElement).style.background = 'var(--accent-soft)')
        }
        onMouseLeave={(e) =>
          ((e.currentTarget as HTMLElement).style.background = 'transparent')
        }
      >
        {linkLabel} →
      </Link>
    </div>
  );
}