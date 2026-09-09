import { useState, useEffect, useRef } from 'react';
import { stations } from '../data';
import { usePlayerContext } from '../App';

const station = stations[0];

export default function LivePage() {
  const { currentStation, isPlaying, isMuted, volume, play, pause, setVolume, toggleMute } = usePlayerContext();
  const isLive = currentStation?.id === station.id;
  const playing = isLive && isPlaying;

  // Visualiseur : 48 barres avec des valeurs initiales douces
  const [bars, setBars] = useState(() => Array.from({ length: 48 }, () => 0.1));
  const [time, setTime] = useState(new Date());
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Animation du visualiseur plus "organique" (moins saccadée)
  useEffect(() => {
    if (!playing) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      setBars(Array.from({ length: 48 }, () => 0.08));
      return;
    }
    
    const animate = () => {
      setBars(prev => prev.map((b, i) => {
        // Créer des vagues plus organiques en utilisant l'index
        const wave = Math.sin(Date.now() / 200 + i / 4) * 0.3;
        const noise = (Math.random() - 0.5) * 0.4;
        const target = Math.max(0.1, Math.min(1, 0.4 + wave + noise));
        return b + (target - b) * 0.2; // Lissage (lerp)
      }));
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [playing]);

  const fmt = (d: Date) =>
    d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // Aiguille : -45deg (repos) à 35deg (en lecture) pour un balayage plus large et dramatique
  const needleAngle = playing ? 35 : -45;

  const handleToggle = () => {
    if (isLive && isPlaying) {
      pause();
    } else {
      play(station);
    }
  };

  const iconBtn = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '50%', width: 44, height: 44,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: 'rgba(255,255,255,0.6)',
    transition: 'all 0.2s ease',
    backdropFilter: 'blur(4px)',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#050508',
      fontFamily: "'DM Sans', sans-serif",
      color: '#fff',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* ── ARRIÈRE-PLAN AMBIANT ANIMÉ ── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        {/* Orbe principale violette */}
        <div style={{
          position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)',
          width: 800, height: 800, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(109,94,252,0.15) 0%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'float 12s ease-in-out infinite',
        }} />
        {/* Orbe secondaire chaude (pour le contraste) */}
        <div style={{
          position: 'absolute', bottom: '-10%', right: '-10%',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,180,84,0.08) 0%, transparent 70%)',
          filter: 'blur(80px)',
          animation: 'float 15s ease-in-out infinite reverse',
        }} />
        {/* Texture de bruit subtile pour l'aspect "premium" */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.03,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* ── HEADER GLASSMORPHISM ── */}
      <header style={{
        position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '24px 40px',
        background: 'rgba(5, 5, 8, 0.6)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%', background: '#ff5f87',
            boxShadow: playing ? '0 0 12px #ff5f87' : 'none',
            animation: playing ? 'blink 1.5s ease-in-out infinite' : 'none',
          }} />
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>
            {playing ? 'En direct' : 'En veille'}
          </span>
        </div>
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 800, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase' }}>
          {station?.name ?? 'Infinity Radio'}
        </div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.05em', fontVariantNumeric: 'tabular-nums' }}>
          {fmt(time)}
        </div>
      </header>

      {/* ── CONTENU PRINCIPAL ── */}
      <main style={{
        position: 'relative', zIndex: 10,
        maxWidth: 480, margin: '0 auto',
        padding: '60px 24px 80px',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center',
      }}>

        {/* Genre pill */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(109,94,252,0.1)',
          border: '1px solid rgba(109,94,252,0.25)',
          borderRadius: 100, padding: '6px 16px', marginBottom: 32,
          backdropFilter: 'blur(4px)',
        }}>
          <span style={{ fontSize: 11, color: '#a89bff', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {station?.genre ?? 'Pop & R&B'}
          </span>
        </div>

        <h1 style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 'clamp(42px, 8vw, 56px)',
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-0.03em',
          marginBottom: 56,
          textAlign: 'center',
          background: 'linear-gradient(135deg, #ffffff 30%, rgba(255,255,255,0.5) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          {station?.name ?? 'Infinity Radio'}
        </h1>

        {/* ── CADRAN DE TUNING (HERO) ── */}
        <div style={{ position: 'relative', width: 280, height: 280, marginBottom: 48 }}>
          <svg width="280" height="280" viewBox="0 0 280 280" style={{ position: 'absolute', inset: 0 }}>
            {/* Cercle de fond */}
            <circle cx="140" cy="140" r="128" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
            
            {/* Repères du cadran */}
            {Array.from({ length: 48 }).map((_, i) => {
              const angle = (i / 48) * 360 - 90; // Commence en haut
              const major = i % 6 === 0;
              const r1 = major ? 108 : 116;
              const r2 = 124;
              const rad = (angle * Math.PI) / 180;
              const x1 = 140 + r1 * Math.cos(rad);
              const y1 = 140 + r1 * Math.sin(rad);
              const x2 = 140 + r2 * Math.cos(rad);
              const y2 = 140 + r2 * Math.sin(rad);
              
              // Illuminer les repères dans la zone "active" quand playing
              const isActiveZone = playing && i > 20 && i < 40;
              
              return (
                <line
                  key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={isActiveZone ? '#ffb454' : (major ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)')}
                  strokeWidth={major ? 2 : 1}
                  style={{ transition: 'stroke 0.5s ease' }}
                />
              );
            })}
          </svg>

          {/* Aiguille avec traînée lumineuse */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 110, height: 2,
            background: 'linear-gradient(to right, #ffb454 0%, rgba(255,180,84,0.4) 60%, transparent 100%)',
            borderRadius: 2,
            transformOrigin: 'left center',
            transform: `translateY(-50%) rotate(${needleAngle}deg)`,
            transition: 'transform 1.8s cubic-bezier(0.34, 1.3, 0.64, 1)',
            boxShadow: playing ? '0 0 15px rgba(255,180,84,0.6)' : 'none',
            zIndex: 2,
          }} />
          
          {/* Pivot central de l'aiguille */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 12, height: 12, borderRadius: '50%',
            background: '#0a0a12', border: '2px solid #ffb454',
            transform: 'translate(-50%,-50%)',
            boxShadow: '0 0 10px rgba(255,180,84,0.4)',
            zIndex: 3,
          }} />

          {/* ── BOUTON PLAY CENTRAL ── */}
          <button
            onClick={handleToggle}
            style={{
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
              width: 88, height: 88, borderRadius: '50%',
              background: playing 
                ? 'linear-gradient(135deg, #6d5efc, #8f82ff)' 
                : 'rgba(255,255,255,0.05)',
              border: playing ? 'none' : '1px solid rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: '#fff',
              transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
              boxShadow: playing ? '0 0 50px rgba(109,94,252,0.4)' : 'none',
              zIndex: 4,
            }}
            onMouseEnter={(e) => {
              if (!playing) e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            }}
            onMouseLeave={(e) => {
              if (!playing) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
            }}
          >
            {/* Anneau pulsant derrière le bouton (uniquement si playing) */}
            {playing && (
              <div style={{
                position: 'absolute', inset: -8, borderRadius: '50%',
                border: '1px solid rgba(109,94,252,0.5)',
                animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
              }} />
            )}
            
            {playing
              ? <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
              : <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 2 }}><path d="M8 5v14l11-7z" /></svg>
            }
          </button>
        </div>

        {/* ── VISUALISEUR ONDULATOIRE ── */}
        <div style={{ 
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, 
          height: 48, width: '100%', maxWidth: 320, marginBottom: 40 
        }}>
          {bars.map((h, i) => (
            <div key={i} style={{
              flex: 1,
              height: playing ? `${Math.max(8, h * 48)}px` : '4px',
              borderRadius: 4,
              background: playing 
                ? `linear-gradient(to top, #6d5efc, #ffb454)` 
                : 'rgba(255,255,255,0.08)',
              transition: 'height 0.15s ease-out, background 0.4s ease',
              opacity: playing ? 0.9 : 0.4,
            }} />
          ))}
        </div>

        {/* ── CONTRÔLES DE VOLUME ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%', maxWidth: 320 }}>
          <button 
            onClick={toggleMute} 
            style={iconBtn}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
            }}
          >
            {isMuted || volume === 0
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" /></svg>
            }
          </button>
          
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="range" min={0} max={100} value={isMuted ? 0 : volume}
              onChange={e => setVolume(Number(e.target.value))}
              style={{
                width: '100%', height: 4, borderRadius: 4, outline: 'none', cursor: 'pointer',
                WebkitAppearance: 'none',
                // Le dégradé dynamique crée l'effet de "remplissage"
                background: `linear-gradient(to right, #6d5efc ${isMuted ? 0 : volume}%, rgba(255,255,255,0.1) ${isMuted ? 0 : volume}%)`,
                transition: 'background 0.1s',
              }}
            />
            {/* Thumb personnalisé pour Webkit */}
            <style>{`
              input[type=range]::-webkit-slider-thumb {
                -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
                background: #fff; cursor: pointer;
                box-shadow: 0 0 10px rgba(109,94,252,0.8);
                transition: transform 0.1s;
              }
              input[type=range]::-webkit-slider-thumb:hover { transform: scale(1.2); }
            `}</style>
          </div>
          
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 11, color: 'rgba(255,255,255,0.35)', minWidth: 55, textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
          }}>
            {isMuted ? 'MUTE' : `${volume}%`}
          </span>
        </div>
      </main>

      <style>{`
        @keyframes blink { 
          0%, 100% { opacity: 1; box-shadow: 0 0 10px #ff5f87; } 
          50% { opacity: 0.4; box-shadow: 0 0 4px #ff5f87; } 
        }
        @keyframes float {
          0%, 100% { transform: translateX(-50%) translateY(0px); }
          50% { transform: translateX(-50%) translateY(-20px); }
        }
        @keyframes ping {
          75%, 100% { transform: scale(1.5); opacity: 0; }
        }
        @media (max-width: 520px) {
          main { padding: 40px 20px 60px !important; }
        }
      `}</style>
    </div>
  );
}