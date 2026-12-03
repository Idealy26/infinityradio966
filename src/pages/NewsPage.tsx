import { useMemo, useState } from 'react';
import { SearchIcon } from '../components/icons';
import NewsCard from '../components/NewsCard';
import { useSite } from '../context/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { NEWS_CATEGORIES } from '../types';

export default function NewsPage() {
  const { news, settings } = useSite();
  const [category, setCategory] = useState<string>('Toutes');
  const [search, setSearch] = useState('');
  usePageTitle('Actualités', settings.radioName);

  // Seules les catégories qui ont des articles sont proposées
  const categories = useMemo(
    () => ['Toutes', ...NEWS_CATEGORIES.filter((c) => news.some((n) => n.category === c))],
    [news],
  );

  const q = search.trim().toLowerCase();
  const filtered = news.filter(
    (n) =>
      (category === 'Toutes' || n.category === category) &&
      (!q || n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q)),
  );
  const showFeatured = !q && filtered.length > 1;
  const [featured, ...rest] = filtered;

  return (
    <div className="page">
      <div className="container">
        <header className="fade-up" style={{ marginBottom: 40 }}>
          <span className="eyebrow">Actualités</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
            <h1 className="page-title">Les dernières nouvelles</h1>
            <div style={{ position: 'relative', flexShrink: 0, width: 'min(100%, 280px)' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                <SearchIcon />
              </span>
              <label htmlFor="news-search" className="sr-only">
                Rechercher un article
              </label>
              <input
                id="news-search"
                type="search"
                placeholder="Rechercher un article…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input input-pill"
                style={{ paddingLeft: 40, background: 'var(--bg-card)' }}
              />
            </div>
          </div>
        </header>

        {categories.length > 2 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 40 }} role="group" aria-label="Filtrer par catégorie">
            {categories.map((cat) => (
              <button key={cat} className="chip" aria-pressed={category === cat} onClick={() => setCategory(cat)}>
                {cat}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="empty">
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p>{q ? `Aucun résultat pour « ${search} ».` : 'Aucun article pour le moment.'}</p>
          </div>
        ) : (
          <>
            {showFeatured && (
              <div style={{ marginBottom: 32 }}>
                <NewsCard news={featured} featured />
              </div>
            )}
            <div className="grid-cards">
              {(showFeatured ? rest : filtered).map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          </>
        )}

        {news.length > 0 && (
          <div className="card" style={{ marginTop: 64, overflow: 'hidden', display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)' }}>
            <div
              style={{
                background: 'var(--accent)',
                padding: '12px 20px',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                flexShrink: 0,
              }}
            >
              <span className="live-dot white" />
              FLASH
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }} aria-hidden="true">
              <div
                style={{
                  display: 'flex',
                  gap: 48,
                  padding: '12px 24px',
                  width: 'max-content',
                  animation: `ticker ${Math.max(20, news.slice(0, 8).length * 6)}s linear infinite`,
                  whiteSpace: 'nowrap',
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                }}
              >
                {[...news.slice(0, 8), ...news.slice(0, 8)].map((n, i) => (
                  <span key={i}>📌 {n.title}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
