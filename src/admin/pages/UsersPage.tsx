import { useState } from 'react';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { AdminUser, AdminUserInput, UserRole } from '../../types';
import { useToast } from '../toast';
import { Badge, Btn, LoadError, Loading, Modal, PageHeader, SelectField, TextField, Toggle } from '../ui';
import { useCollection } from '../useCollection';

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'editor', label: 'Éditeur — gère les contenus' },
  { value: 'admin', label: 'Administrateur — accès complet' },
];

export default function UsersPage({ currentUserId }: { currentUserId: string }) {
  const notify = useToast();
  const { items, loading, error, reload, create, update, remove } = useCollection(api.users, {
    created: 'Compte créé.',
    updated: 'Compte mis à jour.',
    removed: 'Compte supprimé.',
  });
  const [editing, setEditing] = useState<AdminUser | 'new' | null>(null);
  const [form, setForm] = useState<Partial<AdminUserInput>>({});
  const [busy, setBusy] = useState(false);

  const open = (u: AdminUser | 'new') => {
    setForm(
      u === 'new'
        ? { username: '', displayName: '', role: 'editor', password: '', isActive: true }
        : { username: u.username, displayName: u.displayName, role: u.role, isActive: u.isActive, password: '' },
    );
    setEditing(u);
  };

  const save = async () => {
    if (!form.username?.trim() || !form.displayName?.trim()) return notify('Identifiant et nom obligatoires.', 'error');
    if (editing === 'new' && (form.password?.length ?? 0) < 10) return notify('Mot de passe : 10 caractères minimum.', 'error');
    if (form.password && form.password.length < 10) return notify('Mot de passe : 10 caractères minimum.', 'error');
    const payload = { ...form };
    if (!payload.password) delete payload.password;
    setBusy(true);
    const ok = editing === 'new' ? await create(payload) : editing ? await update(editing.id, payload) : false;
    setBusy(false);
    if (ok) setEditing(null);
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading) return <Loading />;

  const isSelf = editing !== 'new' && editing?.id === currentUserId;

  return (
    <div>
      <PageHeader title="Comptes" subtitle="Personnes ayant accès à cette console. Les éditeurs ne voient ni les paramètres ni les comptes.">
        <Btn variant="primary" onClick={() => open('new')}>
          + Nouveau compte
        </Btn>
      </PageHeader>

      <div className="list">
        {items.map((u) => (
          <div key={u.id} className="row" style={{ opacity: u.isActive ? 1 : 0.55 }}>
            <div className="grow">
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="title">{u.displayName}</span>
                <Badge color={u.role === 'admin' ? '#FF4D8D' : '#45B7D1'}>{u.role === 'admin' ? 'Admin' : 'Éditeur'}</Badge>
                {!u.isActive && <Badge color="#8A8AB4">Désactivé</Badge>}
                {u.id === currentUserId && <span className="muted small">(vous)</span>}
              </div>
              <div className="meta">
                <span>@{u.username}</span>
                <span>Dernière connexion : {u.lastLoginAt ? formatDate(u.lastLoginAt, true) : 'jamais'}</span>
              </div>
            </div>
            <div className="actions">
              <Btn onClick={() => open(u)}>Modifier</Btn>
              {u.id !== currentUserId && (
                <Btn variant="danger" icon aria-label="Supprimer" onClick={() => remove(u.id, `Supprimer le compte de ${u.displayName} ?`)}>
                  ✕
                </Btn>
              )}
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Nouveau compte' : `Modifier — ${editing.displayName}`} onClose={() => setEditing(null)}>
          <div className="form-grid">
            <TextField label="Identifiant de connexion" value={form.username} onChange={(v) => setForm((p) => ({ ...p, username: v }))} autoComplete="off" />
            <TextField label="Nom affiché" value={form.displayName} onChange={(v) => setForm((p) => ({ ...p, displayName: v }))} />
          </div>
          {!isSelf && (
            <SelectField label="Rôle" value={form.role ?? 'editor'} onChange={(v) => setForm((p) => ({ ...p, role: v }))} options={ROLES} />
          )}
          <TextField
            label={editing === 'new' ? 'Mot de passe' : 'Nouveau mot de passe'}
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(v) => setForm((p) => ({ ...p, password: v }))}
            hint={editing === 'new' ? '10 caractères minimum. Communiquez-le à la personne de façon sûre.' : 'Laisser vide pour ne pas changer. Un changement déconnecte la personne.'}
          />
          {!isSelf && (
            <div className="toggle-row">
              <div>
                <strong>Compte actif</strong>
                <span className="muted small">Un compte désactivé ne peut plus se connecter.</span>
              </div>
              <Toggle on={!!form.isActive} onChange={(v) => setForm((p) => ({ ...p, isActive: v }))} label="Compte actif" />
            </div>
          )}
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
