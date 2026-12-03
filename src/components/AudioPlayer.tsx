import { usePlayerContext } from '../context/player';
import { formatNumber } from '../lib/format';
import { MuteIcon, PauseIcon, PlayIcon, VolumeIcon } from './icons';

/** Lecteur fixé en bas de l'écran, visible dès qu'une station a été lancée. */
export default function AudioPlayer() {
  const { currentStation, status, isPlaying, isLoading, volume, isMuted, toggle, setVolume, toggleMute } =
    usePlayerContext();
  if (!currentStation) return null;

  const color = currentStation.color;
  const subtitle =
    status === 'error'
      ? 'Flux indisponible pour le moment'
      : currentStation.currentShow || currentStation.genre;

  return (
    <div
      role="region"
      aria-label="Lecteur audio"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--player-h)',
        background: 'var(--player-bg)',
        backdropFilter: 'blur(24px)',
        borderTop: '1px solid var(--border)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: 20,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${color}, var(--accent-2))`,
        }}
      />

      {/* Station */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
        {currentStation.coverImage && (
          <img
            src={currentStation.coverImage}
            alt=""
            width={52}
            height={52}
            style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover', flexShrink: 0, boxShadow: `0 0 20px ${color}40` }}
          />
        )}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 15,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {currentStation.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
            {isPlaying && <span className="live-dot" style={{ width: 6, height: 6 }} />}
            <span
              style={{
                fontSize: 12,
                color: status === 'error' ? 'var(--accent)' : 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {subtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Lecture / pause */}
      <button
        onClick={() => toggle(currentStation)}
        aria-label={isPlaying || isLoading ? 'Mettre en pause' : 'Écouter'}
        style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          flexShrink: 0,
          background: isPlaying ? `linear-gradient(135deg, ${color}, var(--accent-2))` : 'var(--bg-card-hover)',
          border: '1px solid var(--border)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isPlaying ? `0 0 24px ${color}50` : 'none',
        }}
      >
        {isLoading ? <div className="spinner" /> : isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>

      {/* Volume */}
      <div className="hide-sm" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <button
          onClick={toggleMute}
          aria-label={isMuted ? 'Réactiver le son' : 'Couper le son'}
          style={{ color: 'var(--text-secondary)', padding: 4, display: 'flex' }}
        >
          {isMuted || volume === 0 ? <MuteIcon /> : <VolumeIcon />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={isMuted ? 0 : volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          style={{ width: 90, accentColor: color, cursor: 'pointer' }}
        />
      </div>

      {currentStation.listeners > 0 && (
        <div
          className="hide-sm"
          style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}
        >
          <span aria-hidden="true">👥</span>
          {formatNumber(currentStation.listeners)}
        </div>
      )}

      {isPlaying && (
        <div className="hide-sm" aria-hidden="true" style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 28, flexShrink: 0 }}>
          {[16, 22, 18, 26, 20, 14, 24].map((h, i) => (
            <div
              key={i}
              style={{
                width: 3,
                height: h,
                background: color,
                borderRadius: 2,
                transformOrigin: 'bottom',
                animation: `bar-bounce ${0.6 + i * 0.07}s ease-in-out infinite`,
                animationDelay: `${(i * 0.05) % 0.35}s`,
                opacity: 0.85,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
