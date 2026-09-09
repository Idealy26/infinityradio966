import { useState } from 'react';
import { shows } from '../data';
import ShowCard from '../components/ShowCard';
import type { Show } from '../types';

const filters: { key: Show['category'] | 'tous'; label: string }[] = [
  { key: 'tous', label: 'Toutes' },
  { key: 'emission', label: 'Émissions' },
  { key: 'musique', label: 'Musique' },
  { key: 'actualite', label: 'Actualités' },
];

const schedule = [
  { time: '06:00', show: 'Le Grand Matin', host: 'Aminata Diallo', type: 'emission' },
  { time: '09:00', show: 'Music Box', host: 'DJ Wave', type: 'musique' },
  { time: '12:00', show: 'Midi Infos', host: 'Jean-Paul Rakoto', type: 'actualite' },
  { time: '14:00', show: 'Afterwork Sessions', host: 'Clara F.', type: 'musique' },
  { time: '18:00', show: 'Sport & Passion', host: 'Koffi Agbévi', type: 'emission' },
  { time: '20:00', show: 'Débat du Soir', host: 'Carine Mboup', type: 'emission' },
  { time: '22:00', show: 'Electro Night', host: 'DJ Pulse', type: 'musique' },
  { time: '00:00', show: 'Jazz & Chill', host: 'Miles Fontaine', type: 'musique' },
];

const typeColors: Record<string, string> = {
  emission: 'var(--accent)',
  musique: '#A29BFE',
  actualite: '#45B7D1',
};

export default function ShowsPage() {
  const [filter, setFilter] = useState<Show['category'] | 'tous'>('tous');

  const filtered = filter === 'tous' ? shows : shows.filter((s) => s.category === filter);

  const now = new Date();
  const currentHour = now.getHours();

  return (
    <div style={{ padding: '60px 0 80px' }}>
      <div className="container">

        {/* Header */}
        <div className="fade-up" style={{ marginBottom: 48 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: 'var(--accent)',
              textTransform: 'uppercase',
              marginBottom: 10,
              display: 'block',
            }}
          >
            Programmation
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 4vw, 52px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              marginBottom: 12,
            }}
          >
            Nos émissions
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 500 }}>
            Émissions, magazines musicaux et journaux d'information — du contenu pensé pour vous.
          </p>
        </div>

        {/* Today's schedule */}
        <div
          style={{
            marginBottom: 56,
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '18px 24px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="live-dot" />
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                Programme du jour
              </h2>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <div style={{ display: 'flex', minWidth: 600 }}>
              {schedule.map((item, i) => {
                const hour = parseInt(item.time);
                const isNow = hour <= currentHour && (i === schedule.length - 1 || parseInt(schedule[i + 1].time) > currentHour);
                const isPast = !isNow && hour < currentHour;
                const color = typeColors[item.type];
                return (
                  <div
                    key={item.time}
                    style={{
                      flex: 1,
                      padding: '14px 12px',
                      borderRight: i < schedule.length - 1 ? '1px solid var(--border)' : 'none',
                      background: isNow ? 'var(--accent-soft)' : 'transparent',
                      position: 'relative',
                      minWidth: 100,
                    }}
                  >
                    {isNow && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 2,
                          background: 'var(--accent)',
                        }}
                      />
                    )}
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: isNow ? 'var(--accent)' : isPast ? 'var(--text-muted)' : 'var(--text-primary)',
                        marginBottom: 4,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.time}
                    </div>
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: color,
                        marginBottom: 6,
                        opacity: isPast ? 0.3 : 1,
                      }}
                    />
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        marginBottom: 2,
                        color: isPast ? 'var(--text-muted)' : 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.show}
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.host}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 32, flexWrap: 'wrap' }}>
          {filters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={{
                padding: '9px 20px',
                borderRadius: 'var(--radius-full)',
                fontSize: 13,
                fontWeight: filter === key ? 600 : 400,
                color: filter === key ? '#fff' : 'var(--text-secondary)',
                background: filter === key
                  ? 'linear-gradient(135deg, var(--accent), var(--accent-2))'
                  : 'var(--bg-card)',
                border: filter === key ? 'none' : '1px solid var(--border)',
                transition: 'all 0.2s',
                cursor: 'pointer',
              }}
            >
              {label}
              <span
                style={{
                  marginLeft: 6,
                  background: 'rgba(255,255,255,0.15)',
                  padding: '1px 6px',
                  borderRadius: 4,
                  fontSize: 11,
                }}
              >
                {key === 'tous' ? shows.length : shows.filter((s) => s.category === key).length}
              </span>
            </button>
          ))}
        </div>

        {/* Shows list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </div>
      </div>
    </div>
  );
}