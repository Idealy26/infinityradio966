import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLoader } from '../../hooks/useLoader';
import { api } from '../../lib/api';
import { formatCompact, formatNumber } from '../../lib/format';
import type { ContactMessage, ListenerPoint, NewsItem, Station, StatsOverview } from '../../types';
import { Badge, LoadError, Loading, PageHeader } from '../ui';

interface Data {
  overview: StatsOverview;
  station: Station | null;
  news: NewsItem[];
  messages: ContactMessage[];
}

async function loadDashboard(): Promise<Data> {
  const [overview, stations, news, messages] = await Promise.all([
    api.stats.overview(),
    api.stations.list(),
    api.news.list(),
    api.messages.list(),
  ]);
  return { overview, station: stations[0] ?? null, news, messages };
}

export default function DashboardPage() {
  const { data, error, reload } = useLoader(loadDashboard);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { overview: o, station, news, messages } = data;
  const unread = messages.filter((m) => !m.isRead).slice(0, 4);

  return (
    <div>
      <PageHeader
        title="Tableau de bord"
        subtitle={new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      />

      <div className="a-grid stats" style={{ marginBottom: 16 }}>
        <Stat
          label="Antenne"
          value={station?.isLive ? 'En direct' : 'Hors antenne'}
          sub={station?.currentShow || station?.frequency || 'Aucune station'}
          color={station?.isLive ? 'var(--green)' : 'var(--muted)'}
          icon="📡"
          to="/admin/antenne"
        />
        <Stat label="Auditeurs" value={formatCompact(o.totalListeners)} sub="valeur affichée sur le site" color="var(--accent)" icon="👥" to="/admin/antenne" />
        <Stat label="Émissions actives" value={o.activeShows} sub={`${o.totalShows} au total`} color="var(--accent2)" icon="🎙️" to="/admin/emissions" />
        <Stat label="Articles publiés" value={o.publishedNews} sub={`${o.draftNews} brouillon(s) · ${formatCompact(o.totalViews)} vues`} color="var(--amber)" icon="📰" to="/admin/actualites" />
        <Stat label="Messages non lus" value={o.unreadMessages} sub="formulaire de contact" color={o.unreadMessages ? 'var(--red)' : 'var(--muted)'} icon="✉️" to="/admin/messages" />
        <Stat label="Abonnés newsletter" value={o.subscribers} sub="inscrits sur le site" color="var(--green)" icon="📬" to="/admin/newsletter" />
      </div>

      <div className="a-grid two" style={{ marginBottom: 16 }}>
        <AudienceChart />

        <div className="a-card">
          <h2>Messages récents</h2>
          {unread.length === 0 ? (
            <p className="muted">Aucun message non lu. 🎉</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {unread.map((m) => (
                <Link key={m.id} to="/admin/messages" style={{ textDecoration: 'none', display: 'block' }}>
                  <strong style={{ fontSize: 13 }}>{m.name}</strong>
                  <div className="muted small" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {m.message}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="a-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0 }}>Derniers articles</h2>
          <Link to="/admin/actualites" className="btn">
            Tout voir
          </Link>
        </div>
        {news.length === 0 ? (
          <p className="muted">Aucun article pour l'instant.</p>
        ) : (
          news.slice(0, 6).map((n, i) => (
            <div
              key={n.id}
              style={{ display: 'flex', gap: 14, padding: '10px 0', borderTop: i ? '1px solid var(--border)' : 'none', alignItems: 'center' }}
            >
              <Badge color={n.status === 'published' ? '#00D68F' : '#FFB800'}>{n.status === 'published' ? 'Publié' : 'Brouillon'}</Badge>
              <span style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.title}</span>
              <span className="muted small" style={{ flexShrink: 0 }}>
                👁 {formatNumber(n.views)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, sub, color, icon, to }: { label: string; value: string | number; sub: string; color: string; icon: string; to: string }) {
  return (
    <Link to={to} className="a-card stat" style={{ textDecoration: 'none' }}>
      <div className="bg-icon" aria-hidden="true">{icon}</div>
      <div className="label">{label}</div>
      <div className="value" style={{ color }}>
        {value}
      </div>
      <div className="sub">{sub}</div>
    </Link>
  );
}

function AudienceChart() {
  const [hours, setHours] = useState(24);
  const [points, setPoints] = useState<ListenerPoint[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.stats
      .listeners(hours)
      .then((p) => !cancelled && setPoints(p))
      .catch(() => !cancelled && setPoints([]));
    return () => {
      cancelled = true;
    };
  }, [hours]);

  const max = Math.max(1, ...(points ?? []).map((p) => p.listeners));
  const peak = points?.length ? Math.max(...points.map((p) => p.listeners)) : 0;
  const avg = points?.length ? Math.round(points.reduce((a, p) => a + p.listeners, 0) / points.length) : 0;
  const label = (iso: string) =>
    hours <= 24
      ? new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });

  return (
    <div className="a-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: 10, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>Audience</h2>
        <div className="chips" style={{ margin: 0 }}>
          {[
            [24, '24 h'],
            [24 * 7, '7 jours'],
            [24 * 30, '30 jours'],
          ].map(([h, l]) => (
            <button key={h} aria-pressed={hours === h} onClick={() => setHours(h as number)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <p className="muted small" style={{ marginBottom: 18 }}>
        Relevé toutes les 15 minutes à partir du nombre d'auditeurs de l'antenne (si les statistiques sont activées).
        {points && points.length > 0 && ` Pic : ${formatNumber(peak)} · moyenne : ${formatNumber(avg)}.`}
      </p>
      {!points ? (
        <div className="chart" />
      ) : points.length === 0 ? (
        <p className="muted" style={{ height: 140, display: 'flex', alignItems: 'center' }}>
          Pas encore de mesure sur cette période.
        </p>
      ) : (
        <>
          <div className="chart" role="img" aria-label={`Audience : pic ${peak}, moyenne ${avg}`}>
            {points.map((p) => (
              <div key={p.hour} className="bar" style={{ height: `${(p.listeners / max) * 100}%` }} title={`${label(p.hour)} : ${formatNumber(p.listeners)}`} />
            ))}
          </div>
          <div className="chart-axis">
            <span>{label(points[0].hour)}</span>
            <span>{label(points[points.length - 1].hour)}</span>
          </div>
        </>
      )}
    </div>
  );
}
