import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NewsCard from '../components/NewsCard';
import { useSite } from '../context/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { ApiError, publicApi } from '../lib/api';
import { formatDate, NEWS_CATEGORY_COLORS } from '../lib/format';
import type { NewsItem } from '../types';

type Loaded = { id: string } & ({ status: 'ok'; item: NewsItem } | { status: 'error'; notFound: boolean });
type State = { status: 'loading' } | Loaded;

export default function ArticlePage() {
  const { id = '' } = useParams();
  const { news, settings } = useSite();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  // Tant que la réponse ne concerne pas l'article demandé, on affiche le chargement
  const state: State = loaded && loaded.id === id ? loaded : { status: 'loading' };

  useEffect(() => {
    let cancelled = false;
    publicApi
      .article(id)
      .then((item) => !cancelled && setLoaded({ id, status: 'ok', item }))
      .catch((err) => !cancelled && setLoaded({ id, status: 'error', notFound: err instanceof ApiError && err.status === 404 }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  usePageTitle(state.status === 'ok' ? state.item.title : 'Actualités', settings.radioName);

  if (state.status === 'loading') {
    return (
      <div className="page container" style={{ maxWidth: 820 }}>
        <div className="skeleton" style={{ height: 24, width: 120, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 48, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 360, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 120 }} />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="page container empty">
        <div style={{ fontSize: 48, marginBottom: 12 }}>📰</div>
        <p style={{ marginBottom: 24 }}>
          {state.notFound ? "Cet article n'existe pas ou n'est plus en ligne." : "Impossible de charger l'article."}
        </p>
        <Link to="/actualites" className="btn-ghost">
          ← Toutes les actualités
        </Link>
      </div>
    );
  }

  const { item } = state;
  const color = NEWS_CATEGORY_COLORS[item.category];
  const related = news.filter((n) => n.id !== item.id && n.category === item.category).slice(0, 3);
  const paragraphs = (item.content || item.excerpt).split(/\n{2,}/).filter(Boolean);

  return (
    <article className="page">
      <div className="container" style={{ maxWidth: 820 }}>
        <Link to="/actualites" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          ← Actualités
        </Link>

        <header style={{ margin: '24px 0 32px' }}>
          <span
            style={{
              display: 'inline-block',
              background: color,
              color: '#000',
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 6,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            {item.category}
          </span>
          <h1 style={{ fontSize: 'clamp(28px, 4.5vw, 46px)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: 16 }}>
            {item.title}
          </h1>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            <time dateTime={item.publishedAt}>{formatDate(item.publishedAt, true)}</time> · {item.readTime} min de lecture
          </div>
        </header>

        {item.imageUrl && (
          <img
            src={item.imageUrl}
            alt=""
            style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 'var(--radius-lg)', marginBottom: 32 }}
          />
        )}

        {item.content && item.excerpt && (
          <p style={{ fontSize: 19, lineHeight: 1.6, color: 'var(--text-primary)', fontWeight: 500, marginBottom: 24 }}>{item.excerpt}</p>
        )}

        <div style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {paragraphs.map((p, i) => (
            <p key={i} style={{ whiteSpace: 'pre-line' }}>
              {p}
            </p>
          ))}
        </div>
      </div>

      {related.length > 0 && (
        <div className="container" style={{ marginTop: 72 }}>
          <h2 style={{ fontSize: 24, marginBottom: 24 }}>Dans la même rubrique</h2>
          <div className="grid-cards">
            {related.map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
