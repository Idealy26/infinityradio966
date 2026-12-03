import { useState } from 'react';
import { api } from '../../lib/api';
import type { TeamMember, TeamMemberInput } from '../../types';
import { useToast } from '../toast';
import { Btn, ColorField, Empty, LoadError, Loading, Modal, PageHeader, TextField } from '../ui';
import { useCollection } from '../useCollection';

const EMOJIS = ['🎙️', '🎧', '📰', '⚽', '💻', '🎵', '📻', '🎤', '🎬', '📷', '🌍', '⭐'];

export default function TeamPage() {
  const notify = useToast();
  const { items, setItems, loading, error, reload, create, update, remove } = useCollection(api.team, {
    created: 'Membre ajouté.',
    updated: 'Membre mis à jour.',
    removed: 'Membre retiré.',
  });
  const [editing, setEditing] = useState<TeamMember | 'new' | null>(null);
  const [form, setForm] = useState<Partial<TeamMemberInput>>({});
  const [busy, setBusy] = useState(false);

  const open = (m: TeamMember | 'new') => {
    setForm(m === 'new' ? { name: '', role: '', emoji: '🎙️', color: '#A29BFE' } : { ...m });
    setEditing(m);
  };

  const save = async () => {
    if (!form.name?.trim()) return notify('Le nom est obligatoire.', 'error');
    setBusy(true);
    const ok = editing === 'new' ? await create(form) : editing ? await update(editing.id, form) : false;
    setBusy(false);
    if (ok) setEditing(null);
  };

  /** Échange l'ordre de deux membres voisins. */
  const move = async (index: number, dir: -1 | 1) => {
    const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    const a = sorted[index];
    const b = sorted[index + dir];
    if (!a || !b) return;
    const [orderA, orderB] = a.sortOrder === b.sortOrder ? [index + dir, index] : [b.sortOrder, a.sortOrder];
    setItems((p) => p.map((m) => (m.id === a.id ? { ...m, sortOrder: orderA } : m.id === b.id ? { ...m, sortOrder: orderB } : m)));
    await Promise.all([update(a.id, { sortOrder: orderA }, true), update(b.id, { sortOrder: orderB }, true)]);
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading) return <Loading />;

  const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div>
      <PageHeader title="Équipe" subtitle="Membres affichés sur la page « À propos », dans cet ordre.">
        <Btn variant="primary" onClick={() => open('new')}>
          + Ajouter un membre
        </Btn>
      </PageHeader>

      {sorted.length === 0 ? (
        <Empty icon="👥" text="Aucun membre. La section « Notre équipe » est masquée sur le site." />
      ) : (
        <div className="list">
          {sorted.map((m, i) => (
            <div key={m.id} className="row">
              <div
                aria-hidden="true"
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  background: m.color + '22',
                  border: `2px solid ${m.color}55`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  flexShrink: 0,
                }}
              >
                {m.emoji}
              </div>
              <div className="grow">
                <span className="title">{m.name}</span>
                <div className="meta">{m.role || '—'}</div>
              </div>
              <div className="actions">
                <Btn icon aria-label="Monter" disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </Btn>
                <Btn icon aria-label="Descendre" disabled={i === sorted.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </Btn>
                <Btn onClick={() => open(m)}>Modifier</Btn>
                <Btn variant="danger" icon aria-label="Supprimer" onClick={() => remove(m.id, `Retirer ${m.name} de l'équipe ?`)}>
                  ✕
                </Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Nouveau membre' : `Modifier — ${editing.name}`} onClose={() => setEditing(null)}>
          <TextField label="Nom" value={form.name} onChange={(v) => setForm((p) => ({ ...p, name: v }))} required maxLength={120} />
          <TextField label="Rôle" value={form.role} onChange={(v) => setForm((p) => ({ ...p, role: v }))} placeholder="Animatrice, journaliste…" />
          <div className="field">
            <span className="label">Icône</span>
            <div className="swatches">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  className="swatch"
                  aria-pressed={form.emoji === e}
                  onClick={() => setForm((p) => ({ ...p, emoji: e }))}
                  style={{ background: 'var(--bg3)', fontSize: 16, width: 36, height: 36 }}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <ColorField label="Couleur" value={form.color ?? ''} onChange={(v) => setForm((p) => ({ ...p, color: v }))} />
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
