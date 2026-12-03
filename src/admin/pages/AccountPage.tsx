import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, errorMessage } from '../../lib/api';
import type { AdminUser } from '../../types';
import { useToast } from '../toast';
import { Btn, PageHeader, TextField } from '../ui';

export default function AccountPage({ user, onUserChange }: { user: AdminUser; onUserChange: (u: AdminUser) => void }) {
  const notify = useToast();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState<'name' | 'pwd' | null>(null);

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setBusy('name');
    try {
      onUserChange(await api.auth.updateProfile(displayName.trim()));
      notify('Nom mis à jour.');
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(null);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pwd.next.length < 10) return notify('Le nouveau mot de passe doit faire 10 caractères minimum.', 'error');
    if (pwd.next !== pwd.confirm) return notify('Les deux mots de passe ne correspondent pas.', 'error');
    setBusy('pwd');
    try {
      await api.auth.changePassword(pwd.current, pwd.next);
      setPwd({ current: '', next: '', confirm: '' });
      notify('Mot de passe modifié. Vos autres sessions ont été déconnectées.');
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <PageHeader title="Mon compte" subtitle={`Connecté en tant que @${user.username} · ${user.role === 'admin' ? 'administrateur' : 'éditeur'}`} />

      <form className="a-card" onSubmit={saveName} style={{ marginBottom: 16 }}>
        <h2>Profil</h2>
        <TextField label="Nom affiché" value={displayName} onChange={setDisplayName} maxLength={80} />
        <div className="form-actions">
          <Btn type="submit" variant="primary" disabled={busy !== null || displayName.trim() === user.displayName}>
            Enregistrer
          </Btn>
        </div>
      </form>

      <form className="a-card" onSubmit={savePassword}>
        <h2>Changer de mot de passe</h2>
        <TextField label="Mot de passe actuel" type="password" autoComplete="current-password" value={pwd.current} onChange={(v) => setPwd((p) => ({ ...p, current: v }))} />
        <TextField
          label="Nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          value={pwd.next}
          onChange={(v) => setPwd((p) => ({ ...p, next: v }))}
          hint="10 caractères minimum. Une phrase de passe est plus sûre et plus facile à retenir."
        />
        <TextField label="Confirmation" type="password" autoComplete="new-password" value={pwd.confirm} onChange={(v) => setPwd((p) => ({ ...p, confirm: v }))} />
        <div className="form-actions">
          <Btn type="submit" variant="primary" disabled={busy !== null || !pwd.current || !pwd.next}>
            {busy === 'pwd' ? 'Modification…' : 'Modifier le mot de passe'}
          </Btn>
        </div>
      </form>
    </div>
  );
}
