import { usePlayerContext } from '../App';

export default function AudioPlayer() {
  const { currentStation, isPlaying, volume, isMuted, isLoading, play, setVolume, toggleMute } =
    usePlayerContext();

  if (!currentStation) return null;

  const handlePlayPause = () => {
    play(currentStation);
  };

  return (
    <div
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
      {/* Accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${currentStation.color}, var(--accent-2))`,
        }}
      />

      {/* Station info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 12,
            overflow: 'hidden',
            flexShrink: 0,
            boxShadow: `0 0 20px ${currentStation.color}40`,
          }}
        >
          <img
            src={currentStation.coverImage}
            alt={currentStation.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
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
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 2,
            }}
          >
            {isPlaying && <span className="live-dot" style={{ width: 6, height: 6 }} />}
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {currentStation.currentShow ?? currentStation.genre}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
        {/* Play/Pause */}
        <button
          onClick={handlePlayPause}
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: isPlaying
              ? `linear-gradient(135deg, ${currentStation.color}, var(--accent-2))`
              : 'var(--bg-card-hover)',
            border: '1px solid var(--border)',
            color: '#fff',
            fontSize: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.15s, box-shadow 0.15s',
            boxShadow: isPlaying ? `0 0 24px ${currentStation.color}50` : 'none',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isLoading ? (
            <LoadingSpinner />
          ) : isPlaying ? (
            <PauseIcon />
          ) : (
            <PlayIcon />
          )}
        </button>
      </div>

      {/* Volume */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}
        className="volume-ctrl"
      >
        <button
          onClick={toggleMute}
          style={{ color: 'var(--text-secondary)', fontSize: 16, padding: 4 }}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? <MuteIcon /> : <VolumeIcon />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={isMuted ? 0 : volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          style={{ width: 90, accentColor: currentStation.color, cursor: 'pointer' }}
        />
      </div>

      {/* Listeners */}
      <div
        style={{
          fontSize: 12,
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          flexShrink: 0,
        }}
        className="listeners"
      >
        <span style={{ fontSize: 14 }}>👥</span>
        {currentStation.listeners.toLocaleString()}
      </div>

      {/* Visualizer bars */}
      {isPlaying && (
        <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 28, flexShrink: 0 }} className="visualizer">
          {Array.from({ length: 7 }).map((_, i) => (
            <VisualizerBar key={i} index={i} color={currentStation.color} />
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 600px) {
          .volume-ctrl { display: none !important; }
          .visualizer { display: none !important; }
          .listeners { display: none !important; }
        }
        @keyframes bar-bounce {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}

function VisualizerBar({ index, color }: { index: number; color: string }) {
  const delays = [0, 0.15, 0.3, 0.05, 0.25, 0.1, 0.35];
  const heights = [16, 22, 18, 26, 20, 14, 24];
  return (
    <div
      style={{
        width: 3,
        height: heights[index],
        background: color,
        borderRadius: 2,
        transformOrigin: 'bottom',
        animation: `bar-bounce ${0.6 + index * 0.07}s ease-in-out infinite`,
        animationDelay: `${delays[index]}s`,
        opacity: 0.85,
      }}
    />
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M8 5.14v14l11-7-11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}

function VolumeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
    </svg>
  );
}

function MuteIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <div
      style={{
        width: 18,
        height: 18,
        border: '2px solid rgba(255,255,255,0.2)',
        borderTopColor: '#fff',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}