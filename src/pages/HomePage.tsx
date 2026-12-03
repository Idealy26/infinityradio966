import { Link } from 'react-router-dom';
import { Clock } from '../components/Clock';
import { useNow } from '../hooks/useNow';
import { PauseIcon, PlayIcon } from '../components/icons';
import NewsCard from '../components/NewsCard';
import NewsletterForm from '../components/NewsletterForm';
import SectionHeader from '../components/SectionHeader';
import ShowCard from '../components/ShowCard';
import StationCard from '../components/StationCard';
import { usePlayerContext } from '../context/player';
import { useMainStation, useSite } from '../context/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatHour, formatNumber, todaySchedule } from '../lib/format';

export default function HomePage() {
  const { settings, stations, shows, news, schedule } = useSite();
  const station = useMainStation();
  const { currentStation, isPlaying, isLoading, toggle } = usePlayerContext();
  const now = useNow(true);
  usePageTitle(null, settings.radioName);

  const { today, current } = todaySchedule(schedule, now);
  const onAir = current?.title ?? station?.currentShow ?? null;
  const active = !!station && currentStation?.id === station.id && (isPlaying || isLoading);

  return (
    <div style={{ overflowX: 'hidden' }}>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section style={{ minHeight: '88vh', display: 'flex', alignItems: 'center', padding: '60px 0 80px' }}>
        <div className="container">
          <div className="hero-grid">
            <div className="fade-up">
              <h1 style={{ fontSize: 'clamp(42px, 6vw, 80px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.04em', marginBottom: 20 }}>
                Votre radio, <span className="gradient-text">partout,</span>
                <br />
                tout le temps.
              </h1>
              <p style={{ fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 480, marginBottom: 36 }}>
                {settings.tagline ? `${settings.tagline}. ` : ''}
                {settings.radioName}
                {station?.frequency ? ` ${station.frequency}` : ''} vous connecte à ce qui compte vraiment.
              </p>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                {station && (
                  <button className="btn-primary" onClick={() => toggle(station)} style={{ padding: '14px 28px', fontSize: 15 }}>
                    {active ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                    {active ? 'Mettre en pause' : 'Écouter maintenant'}
                  </button>
                )}
                <Link to="/emissions" className="btn-ghost" style={{ padding: '14px 28px', fontSize: 15 }}>
                  Voir les émissions
                </Link>
              </div>
            </div>

            {station && (
              <div className="card" style={{ overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.5)', animation: 'fade-up 0.6s 0.15s ease both' }}>
                <div
                  style={{
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                    padding: '16px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Clock
                    withDate
                    style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, letterSpacing: '-0.04em', color: '#fff' }}
                  />
                  <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 26 }} aria-hidden="true">
                    {[16, 22, 14, 26, 18, 20, 12].map((h, i) => (
                      <div
                        key={i}
                        style={{
                          width: 3,
                          height: active ? h : 8,
                          background: 'rgba(255,255,255,0.7)',
                          borderRadius: 2,
                          transition: 'height 0.3s',
                          transformOrigin: 'bottom',
                          animation: isPlaying && active ? `bar-bounce ${0.6 + i * 0.08}s ease-in-out infinite` : 'none',
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 }}>
                    {station.coverImage && (
                      <img src={station.coverImage} alt="" width={60} height={60} style={{ width: 60, height: 60, borderRadius: 12, objectFit: 'cover' }} />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>{station.name}</div>
                      {onAir && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>{onAir}</div>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>
                        {station.isLive && <span className="live-dot" />}
                        {station.isLive ? 'En direct' : 'Hors antenne'}
                        {station.listeners > 0 && ` · ${formatNumber(station.listeners)} auditeurs`}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggle(station)}
                    style={{
                      width: '100%',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      background: active ? 'var(--bg-card-hover)' : `linear-gradient(135deg, ${station.color}, ${station.color}CC)`,
                      color: '#fff',
                      fontWeight: 600,
                      fontSize: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      border: '1px solid var(--border)',
                    }}
                  >
                    {active ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
                    {active ? 'En écoute…' : `Écouter ${station.name}`}
                  </button>
                </div>

                {today.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '14px 24px', display: 'flex', gap: 18, overflowX: 'auto' }}>
                    {today.map((slot) => {
                      const isCurrent = slot.id === current?.id;
                      return (
                        <div key={slot.id} style={{ flexShrink: 0, textAlign: 'center', maxWidth: 110 }} title={slot.title}>
                          <div style={{ fontSize: 11, color: isCurrent ? 'var(--accent)' : 'var(--text-muted)', fontWeight: isCurrent ? 700 : 400 }}>
                            {formatHour(slot.startHour)}
                          </div>
                          <div
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: '50%',
                              background: isCurrent ? 'var(--accent)' : 'var(--border-hover)',
                              margin: '5px auto',
                            }}
                          />
                          <div style={{ fontSize: 10, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {slot.title}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── AUTRES STATIONS ──────────────────────────────────── */}
      {stations.length > 1 && (
        <section style={{ padding: '40px 0 80px' }}>
          <div className="container">
            <SectionHeader tag="Stations" title="Nos stations" linkTo="/live" linkLabel="Tout écouter" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
              {stations.map((s) => (
                <StationCard key={s.id} station={s} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉMISSIONS ────────────────────────────────────────── */}
      {shows.length > 0 && (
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
      )}

      {/* ── ACTUALITÉS ───────────────────────────────────────── */}
      {news.length > 0 && (
        <section style={{ padding: '80px 0', background: 'var(--bg-secondary)', position: 'relative' }}>
          <div className="container">
            <SectionHeader
              tag="Actualités"
              title="Les dernières nouvelles"
              desc="L'essentiel de l'actualité nationale et internationale."
              linkTo="/actualites"
              linkLabel="Toutes les actus"
            />
            <div className="grid-cards">
              {news.slice(0, 3).map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── NEWSLETTER ───────────────────────────────────────── */}
      {settings.enableNewsletter && (
        <section style={{ padding: '100px 0' }}>
          <div className="container">
            <div
              style={{
                background: 'linear-gradient(135deg, var(--accent-soft), var(--accent-2-soft))',
                border: '1px solid rgba(255,77,109,0.2)',
                borderRadius: 'var(--radius-lg)',
                padding: '60px 24px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 16 }} aria-hidden="true">📻</div>
              <h2 style={{ fontSize: 'clamp(24px, 4vw, 40px)', fontWeight: 800, marginBottom: 12 }}>Ne ratez aucune émission</h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 32px' }}>
                Recevez la grille des programmes et les actualités de la radio directement dans votre boîte mail.
              </p>
              <NewsletterForm />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
