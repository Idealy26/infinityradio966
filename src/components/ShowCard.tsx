import type { Show } from '../types';

const categoryLabel: Record<Show['category'], { label: string; color: string }> = {
  emission: { label: 'Émission', color: '#FF4D6D' },
  musique: { label: 'Musique', color: '#A29BFE' },
  actualite: { label: 'Actualités', color: '#45B7D1' },
};

export default function ShowCard({ show }: { show: Show }) {
  const cat = categoryLabel[show.category];

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        display: 'flex',
        gap: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      {/* Thumbnail */}
      <div style={{ width: 110, flexShrink: 0, overflow: 'hidden', position: 'relative' }}>
        <img
          src={show.imageUrl}
          alt={show.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(to right, transparent, ${cat.color}20)`,
          }}
        />
      </div>

      {/* Info */}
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
          }}
        >
          {cat.label.toUpperCase()}
        </span>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {show.title}
        </h3>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          avec <strong style={{ color: 'var(--text-primary)' }}>{show.host}</strong>
        </p>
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
        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            paddingTop: 8,
            borderTop: '1px solid var(--border)',
          }}
        >
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>🕐 {show.schedule}</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>⏱ {show.duration}</span>
        </div>
      </div>
    </div>
  );
}