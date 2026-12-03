import { useState } from 'react';
import { useNow } from '../hooks/useNow';
import ShowCard from '../components/ShowCard';
import { useSite } from '../context/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { DAYS, formatHour, SHOW_CATEGORY, todayIndex } from '../lib/format';
import type { ShowCategory } from '../types';

const FILTERS: { key: ShowCategory | 'tous'; label: string }[] = [
  { key: 'tous', label: 'Toutes' },
  { key: 'emission', label: 'Émissions' },
  { key: 'musique', label: 'Musique' },
  { key: 'actualite', label: 'Actualités' },
];

export default function ShowsPage() {
  const { shows, schedule, settings } = useSite();
  const [filter, setFilter] = useState<ShowCategory | 'tous'>('tous');
  const now = useNow(true);
  const [day, setDay] = useState(() => todayIndex());
  usePageTitle('Émissions', settings.radioName);

  const filtered = filter === 'tous' ? shows : shows.filter((s) => s.category === filter);
  const isToday = day === todayIndex(now);
  const hour = now.getHours();
  const slots = schedule.filter((s) => s.day === day).sort((a, b) => a.startHour - b.startHour);
  const showById = new Map(shows.map((s) => [s.id, s]));

  return (
    <div className="page">
      <div className="container">
        <header className="fade-up" style={{ marginBottom: 48 }}>
          <span className="eyebrow">Programmation</span>
          <h1 className="page-title" style={{ marginBottom: 12 }}>
            Nos émissions
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 500 }}>
            Émissions, magazines musicaux et journaux d'information — du contenu pensé pour vous.
          </p>
        </header>

        {/* Grille de la semaine */}
        {schedule.length > 0 && (
          <section className="card" style={{ marginBottom: 56, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <h2 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                {isToday && <span className="live-dot" />}
                {isToday ? 'Programme du jour' : `Programme du ${DAYS[day].toLowerCase()}`}
              </h2>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }} role="group" aria-label="Choisir le jour">
                {DAYS.map((d, i) => (
                  <button
                    key={d}
                    className="chip"
                    aria-pressed={day === i}
                    onClick={() => setDay(i)}
                    style={{ padding: '5px 12px', fontSize: 12 }}
                  >
                    {d.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            {slots.length === 0 ? (
              <p style={{ padding: 24, color: 'var(--text-muted)', fontSize: 14 }}>Aucun programme renseigné pour ce jour.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <div style={{ display: 'flex', minWidth: Math.max(600, slots.length * 120) }}>
                  {slots.map((slot, i) => {
                    const isNow = isToday && slot.startHour <= hour && hour < slot.endHour;
                    const isPast = isToday && slot.endHour <= hour;
                    const linked = slot.showId ? showById.get(slot.showId) : undefined;
                    const color = linked ? SHOW_CATEGORY[linked.category].color : slot.color;
                    return (
                      <div
                        key={slot.id}
                        style={{
                          flex: 1,
                          padding: '14px 12px',
                          borderRight: i < slots.length - 1 ? '1px solid var(--border)' : 'none',
                          background: isNow ? 'var(--accent-soft)' : 'transparent',
                          position: 'relative',
                          minWidth: 110,
                        }}
                      >
                        {isNow && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'var(--accent)' }} />}
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: isNow ? 'var(--accent)' : isPast ? 'var(--text-muted)' : 'var(--text-primary)',
                            marginBottom: 4,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {formatHour(slot.startHour)} – {formatHour(slot.endHour)}
                        </div>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, marginBottom: 6, opacity: isPast ? 0.3 : 1 }} />
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            marginBottom: 2,
                            color: isPast ? 'var(--text-muted)' : 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {slot.title}
                        </div>
                        {slot.host && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {slot.host}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 32, flexWrap: 'wrap' }} role="group" aria-label="Filtrer les émissions">
          {FILTERS.map(({ key, label }) => {
            const count = key === 'tous' ? shows.length : shows.filter((s) => s.category === key).length;
            if (key !== 'tous' && count === 0) return null;
            return (
              <button key={key} className="chip" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {label}
                <span style={{ marginLeft: 6, background: 'rgba(255,255,255,0.15)', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="empty">Aucune émission pour le moment.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filtered.map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
