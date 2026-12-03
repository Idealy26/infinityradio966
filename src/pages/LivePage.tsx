import { useEffect, useState } from 'react';
import { Clock } from '../components/Clock';
import { useNow } from '../hooks/useNow';
import { MuteIcon, PauseIcon, PlayIcon, VolumeIcon } from '../components/icons';
import StationCard from '../components/StationCard';
import { usePlayerContext } from '../context/player';
import { useMainStation, useSite } from '../context/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatHour, formatNumber, todaySchedule } from '../lib/format';

const BAR_COUNT = 48;

/** Barres animées du visualiseur (décoratif : le flux est lu en arrière-plan). */
function useBars(active: boolean) {
  const [bars, setBars] = useState(() => Array.from({ length: BAR_COUNT }, () => 0.08));
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      const t = Date.now();
      setBars((prev) =>
        prev.map((b, i) => {
          const wave = Math.sin(t / 200 + i / 4) * 0.3;
          const target = Math.max(0.1, Math.min(1, 0.4 + wave + (Math.random() - 0.5) * 0.4));
          return b + (target - b) * 0.35;
        }),
      );
    }, 80);
    return () => clearInterval(id);
  }, [active]);
  return bars;
}

export default function LivePage() {
  const { settings, stations, schedule } = useSite();
  const station = useMainStation();
  const { currentStation, isPlaying, isLoading, status, isMuted, volume, toggle, setVolume, toggleMute } = usePlayerContext();
  const now = useNow(true);
  usePageTitle('En direct', settings.radioName);

  const isCurrent = !!station && currentStation?.id === station.id;
  const playing = isCurrent && isPlaying;
  const busy = isCurrent && (isPlaying || isLoading);
  const bars = useBars(playing);
  const { current, today } = todaySchedule(schedule, now);
  const next = today.find((s) => s.startHour > now.getHours()) ?? null;
  const volumePct = Math.round((isMuted ? 0 : volume) * 100);

  if (!station) {
    return (
      <div className="container empty">
        <div style={{ fontSize: 48, marginBottom: 12 }}>📡</div>
        <p>Aucune station n'est configurée pour le moment.</p>
      </div>
    );
  }

  const iconBtn: React.CSSProperties = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '50%',
    width: 44,
    height: 44,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'rgba(255,255,255,0.7)',
    flexShrink: 0,
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', minHeight: 'calc(100vh - var(--navbar-h))' }}>
      {/* Halo d'ambiance */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 800,
            height: 800,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(109,94,252,0.15) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>

      <div
        className="container"
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          fontSize: 11,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.5)',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: station.isLive ? '#ff5f87' : 'var(--text-muted)',
              boxShadow: playing ? '0 0 12px #ff5f87' : 'none',
            }}
          />
          {station.isLive ? 'Antenne en direct' : 'Hors antenne'}
        </span>
        <Clock style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.05em' }} />
      </div>

      <section
        style={{
          position: 'relative',
          maxWidth: 480,
          margin: '0 auto',
          padding: '48px 24px 64px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {station.genre && (
          <div
            style={{
              background: 'rgba(109,94,252,0.1)',
              border: '1px solid rgba(109,94,252,0.25)',
              borderRadius: 100,
              padding: '6px 16px',
              marginBottom: 24,
              fontSize: 11,
              color: '#a89bff',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {station.genre}
          </div>
        )}

        <h1
          style={{
            fontSize: 'clamp(40px, 8vw, 56px)',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            marginBottom: 8,
            background: 'linear-gradient(135deg, #ffffff 30%, rgba(255,255,255,0.5) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {station.name}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 40 }}>
          {station.frequency}
          {(current?.title || station.currentShow) && ` · ${current?.title ?? station.currentShow}`}
          {current?.host && ` avec ${current.host}`}
        </p>

        {/* Cadran */}
        <div style={{ position: 'relative', width: 280, height: 280, marginBottom: 40 }}>
          <svg width="280" height="280" viewBox="0 0 280 280" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
            <circle cx="140" cy="140" r="128" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
            {Array.from({ length: 48 }).map((_, i) => {
              const rad = (((i / 48) * 360 - 90) * Math.PI) / 180;
              const major = i % 6 === 0;
              const r1 = major ? 108 : 116;
              const active = playing && i > 20 && i < 40;
              return (
                <line
                  key={i}
                  x1={140 + r1 * Math.cos(rad)}
                  y1={140 + r1 * Math.sin(rad)}
                  x2={140 + 124 * Math.cos(rad)}
                  y2={140 + 124 * Math.sin(rad)}
                  stroke={active ? '#ffb454' : major ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)'}
                  strokeWidth={major ? 2 : 1}
                  style={{ transition: 'stroke 0.5s ease' }}
                />
              );
            })}
          </svg>

          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 110,
              height: 2,
              background: 'linear-gradient(to right, #ffb454 0%, rgba(255,180,84,0.4) 60%, transparent 100%)',
              borderRadius: 2,
              transformOrigin: 'left center',
              transform: `translateY(-50%) rotate(${playing ? 35 : -45}deg)`,
              transition: 'transform 1.8s cubic-bezier(0.34, 1.3, 0.64, 1)',
              boxShadow: playing ? '0 0 15px rgba(255,180,84,0.6)' : 'none',
            }}
          />

          <button
            onClick={() => toggle(station)}
            aria-label={busy ? 'Mettre en pause' : `Écouter ${station.name}`}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%,-50%)',
              width: 88,
              height: 88,
              borderRadius: '50%',
              background: busy ? 'linear-gradient(135deg, #6d5efc, #8f82ff)' : 'rgba(255,255,255,0.06)',
              border: busy ? 'none' : '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              transition: 'background 0.4s, box-shadow 0.4s',
              boxShadow: busy ? '0 0 50px rgba(109,94,252,0.4)' : 'none',
            }}
          >
            {isCurrent && isLoading ? <div className="spinner" style={{ width: 26, height: 26 }} /> : busy ? <PauseIcon size={26} /> : <PlayIcon size={30} />}
          </button>
        </div>

        {isCurrent && status === 'error' && (
          <p role="alert" style={{ color: 'var(--accent)', fontSize: 13, marginBottom: 24 }}>
            Le flux est momentanément indisponible. Réessayez dans un instant.
          </p>
        )}

        {/* Visualiseur */}
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 3, height: 48, width: '100%', maxWidth: 320, marginBottom: 32 }}>
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: playing ? Math.max(8, h * 48) : 4,
                borderRadius: 4,
                background: playing ? 'linear-gradient(to top, #6d5efc, #ffb454)' : 'rgba(255,255,255,0.08)',
                transition: 'height 0.15s ease-out',
              }}
            />
          ))}
        </div>

        {/* Volume */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%', maxWidth: 320 }}>
          <button onClick={toggleMute} style={iconBtn} aria-label={isMuted ? 'Réactiver le son' : 'Couper le son'}>
            {isMuted || volume === 0 ? <MuteIcon size={16} /> : <VolumeIcon size={16} />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={volumePct}
            onChange={(e) => setVolume(Number(e.target.value) / 100)}
            aria-label="Volume"
            style={{ flex: 1, accentColor: '#6d5efc', cursor: 'pointer' }}
          />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.4)', minWidth: 40, textAlign: 'right' }}>
            {isMuted ? 'MUTE' : `${volumePct}%`}
          </span>
        </div>

        {(station.listeners > 0 || next) && (
          <div style={{ marginTop: 40, display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
            {station.listeners > 0 && <span className="card" style={{ padding: '8px 14px' }}>👥 {formatNumber(station.listeners)} auditeurs</span>}
            {next && (
              <span className="card" style={{ padding: '8px 14px' }}>
                Ensuite : <strong style={{ color: 'var(--text-primary)' }}>{next.title}</strong> à {formatHour(next.startHour)}
              </span>
            )}
          </div>
        )}
      </section>

      {stations.length > 1 && (
        <section className="container" style={{ position: 'relative', paddingBottom: 60 }}>
          <h2 style={{ fontSize: 22, marginBottom: 20 }}>Nos autres stations</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
            {stations.slice(1).map((s) => (
              <StationCard key={s.id} station={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
