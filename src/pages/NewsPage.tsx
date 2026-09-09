import { useState } from 'react';
import { news } from '../data';
import NewsCard from '../components/NewsCard';

const categories = ['Toutes', 'Monde', 'Économie', 'Culture', 'Tech', 'Sport', 'Santé'];

export default function NewsPage() {
  const [category, setCategory] = useState('Toutes');
  const [search, setSearch] = useState('');

  const filtered = news.filter((n) => {
    const matchCat = category === 'Toutes' || n.category === category;
    const matchSearch =
      !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div style={{ padding: '60px 0 80px' }}>
      <div className="container">

        {/* Header */}
        <div className="fade-up" style={{ marginBottom: 40 }}>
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
            Actualités
          </span>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(28px, 4vw, 52px)',
                fontWeight: 800,
                letterSpacing: '-0.04em',
              }}
            >
              Les dernières nouvelles
            </h1>

            {/* Search */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="2"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Rechercher un article…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  paddingLeft: 40,
                  paddingRight: 16,
                  paddingTop: 10,
                  paddingBottom: 10,
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  fontSize: 14,
                  outline: 'none',
                  width: 260,
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
                onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
              />
            </div>
          </div>
        </div>

        {/* Category filters */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 40 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '8px 18px',
                borderRadius: 'var(--radius-full)',
                fontSize: 13,
                fontWeight: category === cat ? 600 : 400,
                color: category === cat ? '#fff' : 'var(--text-secondary)',
                background: category === cat
                  ? 'linear-gradient(135deg, var(--accent), var(--accent-2))'
                  : 'var(--bg-card)',
                border: category === cat ? 'none' : '1px solid var(--border)',
                transition: 'all 0.2s',
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Content */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p>Aucun résultat pour "{search}".</p>
          </div>
        ) : (
          <>
            {/* Featured */}
            {featured && !search && (
              <div style={{ marginBottom: 32 }}>
                <NewsCard news={featured} featured />
              </div>
            )}

            {/* Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: 20,
              }}
            >
              {(search ? filtered : rest).map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          </>
        )}

        {/* Ticker */}
        <div
          style={{
            marginTop: 64,
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 0,
            }}
          >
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
              <span className="live-dot" style={{ background: '#fff' }} />
              FLASH
            </div>
            <div
              style={{
                overflow: 'hidden',
                flex: 1,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: 48,
                  padding: '12px 24px',
                  animation: 'ticker 20s linear infinite',
                  whiteSpace: 'nowrap',
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                }}
              >
                {[...news, ...news].map((n, i) => (
                  <span key={i}>📌 {n.title}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}