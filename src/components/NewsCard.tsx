import type { NewsItem } from '../types';

const categoryColors: Record<string, string> = {
  Monde: '#45B7D1',
  Économie: '#F7B731',
  Culture: '#A29BFE',
  Tech: '#00B894',
  Sport: '#FF6B6B',
  Santé: '#74B9FF',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface Props {
  news: NewsItem;
  featured?: boolean;
}

export default function NewsCard({ news, featured = false }: Props) {
  const color = categoryColors[news.category] ?? 'var(--accent)';

  return (
    <article
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        display: featured ? 'grid' : 'flex',
        gridTemplateColumns: featured ? '1fr 1fr' : undefined,
        flexDirection: featured ? undefined : 'column',
        transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        e.currentTarget.style.borderColor = 'var(--border-hover)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = '';
        e.currentTarget.style.borderColor = 'var(--border)';
      }}
    >
      {/* Image */}
      <div
        style={{
          height: featured ? 'auto' : 180,
          minHeight: featured ? 260 : undefined,
          overflow: 'hidden',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <img
          src={news.imageUrl}
          alt={news.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.5))',
          }}
        />
        {/* Category badge */}
        <span
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            background: color,
            color: '#000',
            fontSize: 11,
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: 6,
            letterSpacing: '0.05em',
          }}
        >
          {news.category.toUpperCase()}
        </span>
      </div>

      {/* Content */}
      <div style={{ padding: featured ? '28px 28px' : '16px 18px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: featured ? 22 : 15,
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: '-0.02em',
          }}
        >
          {news.title}
        </h3>
        <p
          style={{
            fontSize: 13,
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            display: '-webkit-box',
            WebkitLineClamp: featured ? 4 : 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {news.excerpt}
        </p>
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'var(--text-muted)',
          }}
        >
          <span>{formatDate(news.publishedAt)}</span>
          <span>{news.readTime} min de lecture</span>
        </div>
      </div>
    </article>
  );
}