import { Link } from 'react-router-dom';
import { formatDate, NEWS_CATEGORY_COLORS } from '../lib/format';
import type { NewsItem } from '../types';

export default function NewsCard({ news, featured = false }: { news: NewsItem; featured?: boolean }) {
  const color = NEWS_CATEGORY_COLORS[news.category] ?? 'var(--accent)';

  return (
    <Link
      to={`/actualites/${news.id}`}
      className={`card lift${featured ? ' news-featured' : ''}`}
      style={{
        overflow: 'hidden',
        display: featured ? 'grid' : 'flex',
        gridTemplateColumns: featured ? '1fr 1fr' : undefined,
        flexDirection: featured ? undefined : 'column',
      }}
    >
      <div
        style={{
          height: featured ? 'auto' : 180,
          minHeight: featured ? 260 : undefined,
          overflow: 'hidden',
          position: 'relative',
          flexShrink: 0,
          background: `linear-gradient(135deg, ${color}33, var(--bg-card-hover))`,
        }}
      >
        {news.imageUrl && (
          <img
            src={news.imageUrl}
            alt=""
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
          />
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.5))' }} />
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
            textTransform: 'uppercase',
          }}
        >
          {news.category}
        </span>
      </div>

      <div style={{ padding: featured ? 28 : '16px 18px 20px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        <h3 style={{ fontSize: featured ? 22 : 15, fontWeight: 700, lineHeight: 1.3 }}>{news.title}</h3>
        {news.excerpt && (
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
        )}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'var(--text-muted)',
          }}
        >
          <time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time>
          <span>{news.readTime} min de lecture</span>
        </div>
      </div>
    </Link>
  );
}
