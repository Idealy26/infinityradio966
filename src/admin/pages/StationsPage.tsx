import { useState } from 'react';
import { api } from '../../lib/api';
import { formatNumber } from '../../lib/format';
import type { Station, StationInput } from '../../types';
import { useToast } from '../toast';
import { Btn, ColorField, Empty, ImageField, LoadError, Loading, Modal, PageHeader, TextField, Toggle } from '../ui';
import { useCollection } from '../useCollection';

const EMPTY: Partial<StationInput> = {
  name: '',
  genre: '',
  description: '',
  frequency: '',
  streamUrl: '',
  coverImage: '',
  color: '#FF4D6D',
  listeners: 0,
  isLive: true,
  currentShow: null,
  sortOrder: 0,
};

/** Antenne : la (ou les) station(s) diffusée(s). La première est la station principale du site. */
export default function StationsPage() {
  const notify = useToast();
  const { items, loading, error, reload, create, update, remove } = useCollection(api.stations, {
    created: 'Station ajoutée.',
    updated: 'Station mise à jour.',
    removed: 'Station supprimée.',
  });
  const [editing, setEditing] = useState<Station | 'new' | null>(null);
  const [form, setForm] = useState<Partial<StationInput>>(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof StationInput>(k: K) => (v: StationInput[K]) => setForm((p) => ({ ...p, [k]: v }));

  const open = (s: Station | 'new') => {
    setForm(s === 'new' ? { ...EMPTY, sortOrder: items.length } : { ...s });
    setEditing(s);
  };

  const save = async () => {
    if (!form.name?.trim()) return notify('Le nom est obligatoire.', 'error');
    setBusy(true);
    const ok = editing === 'new' ? await create(form) : editing ? await update(editing.id, form) : false;
    setBusy(false);
    if (ok) setEditing(null);
  };

  const toggleLive = (s: Station) =>
    update(s.id, { isLive: !s.isLive }, true).then((ok) => ok && notify(s.isLive ? 'Antenne coupée.' : 'Antenne en direct.'));

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading) return <Loading />;

  return (
    <div>
      <PageHeader title="Antenne" subtitle="Flux diffusé sur le site. La première station est la station principale (accueil, page Direct).">
        <Btn variant="primary" onClick={() => open('new')}>
          + Ajouter une station
        </Btn>
      </PageHeader>

      {items.length === 0 ? (
        <Empty icon="📡" text="Aucune station. Ajoutez votre flux pour que le lecteur du site fonctionne." />
      ) : (
        <div className="list">
          {items.map((s, i) => (
            <div key={s.id} className="row" style={{ borderLeft: `3px solid ${s.color}` }}>
              {s.coverImage ? <img className="thumb" src={s.coverImage} alt="" /> : <div className="thumb" />}
              <div className="grow">
                <span className="title">
                  {s.name} {i === 0 && <span className="muted small">· principale</span>}
                </span>
                <div className="meta">
                  {s.frequency && <span>📻 {s.frequency}</span>}
                  {s.currentShow && <span>🎙️ {s.currentShow}</span>}
                  <span>👥 {formatNumber(s.listeners)}</span>
                  <span style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>🔗 {s.streamUrl || 'aucun flux'}</span>
                </div>
              </div>
              <div className="actions" style={{ alignItems: 'center' }}>
                <span className="small" style={{ color: s.isLive ? 'var(--green)' : 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {s.isLive && <span className="live-dot-a" />}
                  {s.isLive ? 'En direct' : 'Coupée'}
                </span>
                <Toggle on={s.isLive} onChange={() => toggleLive(s)} label="Antenne en direct" />
                <Btn onClick={() => open(s)}>Modifier</Btn>
                <Btn variant="danger" icon aria-label="Supprimer" onClick={() => remove(s.id, `Supprimer la station « ${s.name} » ?`)}>
                  ✕
                </Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Nouvelle station' : `Modifier — ${editing.name}`} onClose={() => setEditing(null)}>
          <div className="form-grid">
            <TextField label="Nom" value={form.name} onChange={set('name')} required maxLength={120} />
            <TextField label="Fréquence" value={form.frequency} onChange={set('frequency')} placeholder="96.6 FM" />
          </div>
          <TextField
            label="URL du flux audio"
            value={form.streamUrl}
            onChange={set('streamUrl')}
            placeholder="https://stream.monserveur.com/radio.mp3"
            hint="Flux MP3/AAC en HTTPS (Icecast, Shoutcast, AzuraCast…). Un flux en http:// sera bloqué par les navigateurs sur un site en HTTPS."
          />
          <div className="form-grid">
            <TextField label="Genre" value={form.genre} onChange={set('genre')} placeholder="Pop & R&B" />
            <TextField
              label="Émission en cours (si pas de grille)"
              value={form.currentShow ?? ''}
              onChange={(v) => setForm((p) => ({ ...p, currentShow: v || null }))}
            />
          </div>
          <TextField label="Description" value={form.description} onChange={set('description')} multiline rows={3} />
          <ImageField label="Image de couverture" value={form.coverImage ?? ''} onChange={set('coverImage')} />
          <div className="form-grid">
            <TextField
              label="Auditeurs (affiché)"
              type="number"
              min={0}
              value={form.listeners}
              onChange={(v) => setForm((p) => ({ ...p, listeners: Math.max(0, Math.floor(Number(v) || 0)) }))}
            />
            <TextField
              label="Ordre d'affichage"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(v) => setForm((p) => ({ ...p, sortOrder: Math.max(0, Math.floor(Number(v) || 0)) }))}
              hint="0 = station principale"
            />
          </div>
          <ColorField label="Couleur" value={form.color ?? ''} onChange={set('color')} />
          <div className="toggle-row">
            <strong>Antenne en direct</strong>
            <Toggle on={!!form.isLive} onChange={set('isLive')} label="Antenne en direct" />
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
