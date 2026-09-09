import { usePlayerContext } from '../App';
import type { Station } from '../types';

interface Props {
  station: Station;
  size?: 'default' | 'large';
}

export default function StationCard({ station, size = 'default' }: Props) {
  const { currentStation, isPlaying, play } = usePlayerContext();
  const isActive = currentStation?.id === station.id;
  const isCurrentlyPlaying = isActive && isPlaying;

  return (
    <div
      onClick={() => play(station)}
      style={{
        background: isActive ? 'var(--bg-card-hover)' : 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: `1px solid ${isActive ? station.color + '40' : 'var(--border)'}`,
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
        boxShadow: isActive ? `0 0 32px ${station.color}25` : 'none',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.transform = '';
          e.currentTarget.style.boxShadow = '';
        }
      }}
    >
      {/* Cover image */}
      <div
        style={{
          height: size === 'large' ? 200 : 160,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <img
          src={station.coverImage}
          alt={station.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s',
          }}
        />
        {/* Gradient overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(to bottom, transparent 40%, ${station.color}30 100%)`,
          }}
        />

        {/* Live badge */}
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
              backdropFilter: 'blur(8px)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <span className="live-dot" />
            EN DIRECT
          </div>
        )}

        {/* Play button overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.3)',
            opacity: isActive ? 1 : 0,
            transition: 'opacity 0.2s',
          }}
          className="play-overlay"
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: station.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 24px ${station.color}80`,
            }}
          >
            {isCurrentlyPlaying ? (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            )}
          </div>
        </div>

        {/* Frequency chip */}
        {station.frequency && (
          <div
            style={{
              position: 'absolute',
              bottom: 12,
              right: 12,
              background: station.color + 'CC',
              color: '#fff',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 6,
              backdropFilter: 'blur(4px)',
            }}
          >
            {station.frequency}
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div>
            <h3
              style={{
                fontSize: size === 'large' ? 18 : 15,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                marginBottom: 3,
              }}
            >
              {station.name}
            </h3>
            <span
              style={{
                fontSize: 11,
                color: station.color,
                fontWeight: 600,
                background: station.color + '20',
                padding: '2px 8px',
                borderRadius: 4,
              }}
            >
              {station.genre}
            </span>
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              flexShrink: 0,
              marginTop: 2,
            }}
          >
            <span>👥</span>
            {station.listeners.toLocaleString()}
          </div>
        </div>

        {station.currentShow && (
          <div
            style={{
              marginTop: 10,
              paddingTop: 10,
              borderTop: '1px solid var(--border)',
              fontSize: 12,
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {isCurrentlyPlaying && <span className="live-dot" style={{ width: 6, height: 6 }} />}
            <span>{station.currentShow}</span>
          </div>
        )}
      </div>

      <style>{`
        div:hover .play-overlay { opacity: 1 !important; }
      `}</style>
    </div>
  );
}