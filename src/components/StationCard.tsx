import { usePlayerContext } from '../context/player';
import { formatNumber } from '../lib/format';
import type { Station } from '../types';
import { PauseIcon, PlayIcon } from './icons';

/** Carte cliquable d'une station (utilisée quand la radio diffuse plusieurs flux). */
export default function StationCard({ station }: { station: Station }) {
  const { currentStation, isPlaying, isLoading, toggle } = usePlayerContext();
  const isActive = currentStation?.id === station.id;
  const playing = isActive && (isPlaying || isLoading);

  return (
    <button
      onClick={() => toggle(station)}
      aria-label={`${playing ? 'Mettre en pause' : 'Écouter'} ${station.name}`}
      className="card lift"
      style={{
        textAlign: 'left',
        width: '100%',
        overflow: 'hidden',
        position: 'relative',
        background: isActive ? 'var(--bg-card-hover)' : 'var(--bg-card)',
        borderColor: isActive ? station.color + '40' : undefined,
        boxShadow: isActive ? `0 0 32px ${station.color}25` : undefined,
      }}
    >
      <div style={{ height: 160, position: 'relative', background: `linear-gradient(135deg, ${station.color}50, var(--bg-card))` }}>
        {station.coverImage && (
          <img
            src={station.coverImage}
            alt=""
            loading="lazy"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
        {station.isLive && (
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              background: 'rgba(0,0,0,0.7)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            <span className="live-dot" /> EN DIRECT
          </div>
        )}
        <div
          style={{
            position: 'absolute',
            right: 12,
            bottom: 12,
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: station.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: `0 0 24px ${station.color}80`,
          }}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </div>
      </div>

      <div style={{ padding: '14px 16px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>{station.name}</h3>
          {station.frequency && <span style={{ fontSize: 12, color: station.color, fontWeight: 700 }}>{station.frequency}</span>}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
          {station.currentShow || station.genre}
          {station.listeners > 0 && <span style={{ color: 'var(--text-muted)' }}> · 👥 {formatNumber(station.listeners)}</span>}
        </div>
      </div>
    </button>
  );
}
