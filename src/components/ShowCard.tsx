import { SHOW_CATEGORY } from '../lib/format';
import type { Show } from '../types';

export default function ShowCard({ show }: { show: Show }) {
  const cat = SHOW_CATEGORY[show.category];

  return (
    <article className="card lift" style={{ overflow: 'hidden', display: 'flex' }}>
      <div
        style={{
          width: 110,
          minHeight: 130,
          flexShrink: 0,
          position: 'relative',
          background: `linear-gradient(135deg, ${cat.color}40, var(--bg-card-hover))`,
        }}
      >
        {show.imageUrl && (
          <img
            src={show.imageUrl}
            alt=""
            loading="lazy"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to right, transparent, ${cat.color}20)` }} />
      </div>

      <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: cat.color,
            background: cat.color + '20',
            padding: '2px 8px',
            borderRadius: 4,
            alignSelf: 'flex-start',
            textTransform: 'uppercase',
          }}
        >
          {cat.label}
        </span>
        <h3 style={{ fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {show.title}
        </h3>
        {show.host && (
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            avec <strong style={{ color: 'var(--text-primary)' }}>{show.host}</strong>
          </p>
        )}
        {show.description && (
          <p
            style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.5,
            }}
          >
            {show.description}
          </p>
        )}
        {(show.schedule || show.duration) && (
          <div
            style={{
              marginTop: 'auto',
              display: 'flex',
              gap: 12,
              paddingTop: 8,
              borderTop: '1px solid var(--border)',
              fontSize: 11,
              color: 'var(--text-muted)',
            }}
          >
            {show.schedule && <span>🕐 {show.schedule}</span>}
            {show.duration && <span>⏱ {show.duration}</span>}
          </div>
        )}
      </div>
    </article>
  );
}
