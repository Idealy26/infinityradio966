import { useState } from 'react';
import { api } from '../../lib/api';
import { formatCompact, SHOW_CATEGORY } from '../../lib/format';
import { SHOW_CATEGORIES } from '../../types';
import type { Show, ShowCategory, ShowInput } from '../../types';
import { useToast } from '../toast';
import { Badge, Btn, Empty, ImageField, LoadError, Loading, Modal, PageHeader, SelectField, TextField, Toggle } from '../ui';
import { useCollection } from '../useCollection';

const EMPTY: Partial<ShowInput> = {
  title: '',
  host: '',
  description: '',
  schedule: '',
  imageUrl: '',
  category: 'emission',
  duration: '',
  isActive: true,
  avgListeners: 0,
};

export default function ShowsPage() {
  const notify = useToast();
  const { items, loading, error, reload, create, update, remove } = useCollection(api.shows, {
    created: 'Émission ajoutée.',
    updated: 'Émission mise à jour.',
    removed: 'Émission supprimée.',
  });
  const [filter, setFilter] = useState<ShowCategory | 'all'>('all');
  const [editing, setEditing] = useState<Show | 'new' | null>(null);
  const [form, setForm] = useState<Partial<ShowInput>>(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof ShowInput>(k: K) => (v: ShowInput[K]) => setForm((p) => ({ ...p, [k]: v }));

  const open = (s: Show | 'new') => {
    setForm(s === 'new' ? { ...EMPTY } : { ...s });
    setEditing(s);
  };

  const save = async () => {
    if (!form.title?.trim()) return notify('Le titre est obligatoire.', 'error');
    setBusy(true);
    const ok = editing === 'new' ? await create(form) : editing ? await update(editing.id, form) : false;
    setBusy(false);
    if (ok) setEditing(null);
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading) return <Loading />;

  const filtered = filter === 'all' ? items : items.filter((s) => s.category === filter);

  return (
    <div>
      <PageHeader title="Émissions" subtitle={`${items.filter((s) => s.isActive).length} active(s) sur ${items.length} · seules les émissions actives apparaissent sur le site`}>
        <Btn variant="primary" onClick={() => open('new')}>
          + Nouvelle émission
        </Btn>
      </PageHeader>

      <div className="chips">
        <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          Toutes
        </button>
        {SHOW_CATEGORIES.map((c) => (
          <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {SHOW_CATEGORY[c].label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty icon="🎙️" text="Aucune émission. Créez-en une avec le bouton ci-dessus." />
      ) : (
        <div className="list">
          {filtered.map((s) => {
            const cat = SHOW_CATEGORY[s.category];
            return (
              <div key={s.id} className="row" style={{ borderLeft: `3px solid ${cat.color}`, opacity: s.isActive ? 1 : 0.6 }}>
                {s.imageUrl ? <img className="thumb" src={s.imageUrl} alt="" /> : <div className="thumb" />}
                <div className="grow">
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="title">{s.title}</span>
                    <Badge color={cat.color}>{cat.label}</Badge>
                    {!s.isActive && <Badge color="#8A8AB4">Inactive</Badge>}
                  </div>
                  <div className="meta">
                    {s.host && <span>🎙️ {s.host}</span>}
                    {s.schedule && <span>🕐 {s.schedule}</span>}
                    {s.duration && <span>⏱ {s.duration}</span>}
                    {s.avgListeners > 0 && <span>👥 {formatCompact(s.avgListeners)} moy.</span>}
                  </div>
                </div>
                <div className="actions" style={{ alignItems: 'center' }}>
                  <Toggle on={s.isActive} onChange={(v) => update(s.id, { isActive: v }, true)} label="Émission active" />
                  <Btn onClick={() => open(s)}>Modifier</Btn>
                  <Btn variant="danger" icon aria-label="Supprimer" onClick={() => remove(s.id, `Supprimer définitivement « ${s.title} » ?`)}>
                    ✕
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Nouvelle émission' : `Modifier — ${editing.title}`} onClose={() => setEditing(null)}>
          <TextField label="Titre" value={form.title} onChange={set('title')} required maxLength={160} placeholder="Le Grand Matin" />
          <div className="form-grid">
            <TextField label="Animateur / animatrice" value={form.host} onChange={set('host')} />
            <SelectField
              label="Catégorie"
              value={form.category ?? 'emission'}
              onChange={set('category')}
              options={SHOW_CATEGORIES.map((c) => ({ value: c, label: SHOW_CATEGORY[c].label }))}
            />
          </div>
          <TextField label="Description" value={form.description} onChange={set('description')} multiline rows={3} />
          <ImageField label="Image" value={form.imageUrl ?? ''} onChange={set('imageUrl')} />
          <div className="form-grid three">
            <TextField label="Horaire affiché" value={form.schedule} onChange={set('schedule')} placeholder="Lun–Ven · 6h–9h" />
            <TextField label="Durée" value={form.duration} onChange={set('duration')} placeholder="3h" />
            <TextField
              label="Auditeurs moyens"
              type="number"
              min={0}
              value={form.avgListeners}
              onChange={(v) => setForm((p) => ({ ...p, avgListeners: Math.max(0, Math.floor(Number(v) || 0)) }))}
            />
          </div>
          <div className="toggle-row">
            <div>
              <strong>Émission active</strong>
              <span className="muted small">Visible sur le site public</span>
            </div>
            <Toggle on={!!form.isActive} onChange={set('isActive')} label="Émission active" />
          </div>
          <div className="form-actions">
            <Btn onClick={() => setEditing(null)}>Annuler</Btn>
            <Btn variant="primary" onClick={save} disabled={busy}>
              {busy ? 'Enregistrement…' : 'Enregistrer'}
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
