import { useState } from 'react';
import { api } from '../../lib/api';
import { formatDate, formatNumber, NEWS_CATEGORY_COLORS } from '../../lib/format';
import { NEWS_CATEGORIES } from '../../types';
import type { NewsInput, NewsItem, NewsStatus } from '../../types';
import { useToast } from '../toast';
import { Badge, Btn, Empty, Field, ImageField, LoadError, Loading, Modal, PageHeader, SelectField, TextField } from '../ui';
import { useNow } from '../../hooks/useNow';
import { useCollection } from '../useCollection';

/** ISO → valeur d'un <input type="datetime-local"> (heure locale). */
function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Un brouillon publié plus d'un jour après sa date prend la date du jour. */
const isStale = (iso: string) => new Date(iso).getTime() < Date.now() - 86_400_000;

/** Estimation : ~200 mots par minute. */
const readTimeOf = (text: string) => Math.max(1, Math.round(text.trim().split(/\s+/).filter(Boolean).length / 200));

export default function NewsPage() {
  const notify = useToast();
  const { items, loading, error, reload, create, update, remove } = useCollection(api.news, {
    created: 'Article créé.',
    updated: 'Article mis à jour.',
    removed: 'Article supprimé.',
  });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<NewsStatus | 'all'>('all');
  const [editing, setEditing] = useState<NewsItem | 'new' | null>(null);
  const [form, setForm] = useState<Partial<NewsInput>>({});
  const [busy, setBusy] = useState(false);
  const clock = useNow(true);
  const set = <K extends keyof NewsInput>(k: K) => (v: NewsInput[K]) => setForm((p) => ({ ...p, [k]: v }));

  const open = (n: NewsItem | 'new') => {
    setForm(
      n === 'new'
        ? { title: '', excerpt: '', content: '', category: 'Monde', imageUrl: '', readTime: 3, status: 'draft', publishedAt: new Date().toISOString() }
        : { ...n },
    );
    setEditing(n);
  };

  const save = async (publish?: boolean) => {
    if (!form.title?.trim()) return notify('Le titre est obligatoire.', 'error');
    const payload = { ...form, ...(publish !== undefined ? { status: (publish ? 'published' : 'draft') as NewsStatus } : {}) };
    // Les articles listés ne contiennent pas toujours le temps de lecture exact : on le recalcule
    if (payload.content) payload.readTime = readTimeOf(payload.content);
    setBusy(true);
    const ok = editing === 'new' ? await create(payload) : editing ? await update(editing.id, payload) : false;
    setBusy(false);
    if (ok) setEditing(null);
  };

  const togglePublish = (n: NewsItem) => {
    const next: NewsStatus = n.status === 'published' ? 'draft' : 'published';
    const data: Partial<NewsInput> = { status: next };
    // Publier un ancien brouillon le date d'aujourd'hui
    if (next === 'published' && isStale(n.publishedAt)) data.publishedAt = new Date().toISOString();
    update(n.id, data, true).then((ok) => ok && notify(next === 'published' ? 'Article publié.' : 'Article repassé en brouillon.'));
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading) return <Loading />;

  const q = search.trim().toLowerCase();
  const filtered = items
    .filter((n) => status === 'all' || n.status === status)
    .filter((n) => !q || n.title.toLowerCase().includes(q))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const now = clock.getTime();

  return (
    <div>
      <PageHeader
        title="Actualités"
        subtitle={`${items.filter((n) => n.status === 'published').length} publié(s) · ${items.filter((n) => n.status === 'draft').length} brouillon(s)`}
      >
        <Btn variant="primary" onClick={() => open('new')}>
          + Nouvel article
        </Btn>
      </PageHeader>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <input
          className="a-input"
          type="search"
          placeholder="🔍 Rechercher un article…"
          aria-label="Rechercher un article"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 220 }}
        />
        <div className="chips" style={{ margin: 0 }}>
          {(
            [
              ['all', 'Tous'],
              ['published', 'Publiés'],
              ['draft', 'Brouillons'],
            ] as const
          ).map(([k, l]) => (
            <button key={k} aria-pressed={status === k} onClick={() => setStatus(k)}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Empty icon="📰" text={q ? `Aucun résultat pour « ${search} ».` : "Aucun article pour l'instant."} />
      ) : (
        <div className="list">
          {filtered.map((n) => {
            const scheduled = n.status === 'published' && new Date(n.publishedAt).getTime() > now;
            return (
              <div key={n.id} className="row">
                {n.imageUrl ? <img className="thumb" src={n.imageUrl} alt="" /> : <div className="thumb" />}
                <div className="grow">
                  <span className="title">{n.title}</span>
                  <div className="meta">
                    <Badge color={NEWS_CATEGORY_COLORS[n.category]}>{n.category}</Badge>
                    <Badge color={scheduled ? '#45B7D1' : n.status === 'published' ? '#00D68F' : '#FFB800'}>
                      {scheduled ? 'Programmé' : n.status === 'published' ? 'Publié' : 'Brouillon'}
                    </Badge>
                    <span>📅 {formatDate(n.publishedAt, true)}</span>
                    <span>👁 {formatNumber(n.views)}</span>
                  </div>
                </div>
                <div className="actions">
                  <Btn variant={n.status === 'published' ? 'ghost' : 'success'} onClick={() => togglePublish(n)}>
                    {n.status === 'published' ? '↩ Dépublier' : '▶ Publier'}
                  </Btn>
                  {n.status === 'published' && !scheduled && (
                    <a className="btn icon" href={`/actualites/${n.id}`} target="_blank" rel="noopener" aria-label="Voir sur le site">
                      ↗
                    </a>
                  )}
                  <Btn onClick={() => open(n)}>Modifier</Btn>
                  <Btn variant="danger" icon aria-label="Supprimer" onClick={() => remove(n.id, `Supprimer définitivement « ${n.title} » ?`)}>
                    ✕
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <Modal wide title={editing === 'new' ? 'Nouvel article' : `Modifier — ${editing.title}`} onClose={() => setEditing(null)}>
          <TextField label="Titre" value={form.title} onChange={set('title')} required maxLength={250} />
          <TextField label="Chapô / résumé" value={form.excerpt} onChange={set('excerpt')} multiline rows={2} hint="Affiché sur les cartes et en tête de l'article." />
          <TextField
            label="Contenu"
            value={form.content}
            onChange={set('content')}
            multiline
            rows={12}
            hint={`Laissez une ligne vide entre deux paragraphes. Temps de lecture estimé : ${readTimeOf(form.content ?? '')} min.`}
          />
          <ImageField label="Image" value={form.imageUrl ?? ''} onChange={set('imageUrl')} />
          <div className="form-grid">
            <SelectField label="Catégorie" value={form.category ?? 'Monde'} onChange={set('category')} options={NEWS_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            <Field label="Date de publication" hint="Une date future programme la publication." htmlFor="news-date">
              <input
                id="news-date"
                className="a-input"
                type="datetime-local"
                value={form.publishedAt ? toLocalInput(form.publishedAt) : ''}
                onChange={(e) => e.target.value && setForm((p) => ({ ...p, publishedAt: new Date(e.target.value).toISOString() }))}
              />
            </Field>
          </div>
          <div className="form-actions split">
            <span className="muted small" style={{ alignSelf: 'center' }}>
              Statut actuel : {form.status === 'published' ? 'publié' : 'brouillon'}
            </span>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Btn onClick={() => setEditing(null)}>Annuler</Btn>
              <Btn onClick={() => save(false)} disabled={busy}>
                Enregistrer en brouillon
              </Btn>
              <Btn variant="primary" onClick={() => save(true)} disabled={busy}>
                {busy ? 'Enregistrement…' : 'Publier'}
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
