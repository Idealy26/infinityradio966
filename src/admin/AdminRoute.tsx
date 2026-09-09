import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { api, ApiError } from '../lib/api';
import type { AdminUser } from '../types';
import AdminApp from './radio-admin';

/**
 * Protège /admin : vérifie la session au montage, affiche le formulaire de
 * connexion si elle est absente, la console d'admin sinon.
 */
export default function AdminRoute() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.auth
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const logout = useCallback(async () => {
    await api.auth.logout().catch(() => undefined);
    setUser(null);
  }, []);

  if (checking) return <Splash />;
  if (!user) return <LoginScreen onSuccess={setUser} />;

  return (
    <>
      <AdminApp />
      <button
        onClick={logout}
        style={{
          position: 'fixed',
          top: 18,
          right: 24,
          zIndex: 500,
          padding: '7px 14px',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 600,
          color: '#7070A0',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.12)',
          cursor: 'pointer',
        }}
      >
        Déconnexion — {user.displayName}
      </button>
    </>
  );
}

// ── Écran d'attente ─────────────────────────────────────────────────────────
function Splash() {
  return (
    <div style={{ ...screenSx, color: '#7070A0', fontSize: 14 }}>
      Vérification de la session…
    </div>
  );
}

// ── Formulaire de connexion ─────────────────────────────────────────────────
function LoginScreen({ onSuccess }: { onSuccess: (u: AdminUser) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      onSuccess(await api.auth.login(username.trim(), password));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible');
      setBusy(false);
    }
  };

  return (
    <div style={screenSx}>
      <form
        onSubmit={submit}
        style={{
          width: '100%',
          maxWidth: 380,
          background: '#18182A',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16,
          padding: '36px 32px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg,#6C63FF,#FF4D8D)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              margin: '0 auto 14px',
            }}
          >
            📻
          </div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 19, letterSpacing: '-0.02em' }}>
            Console d'administration
          </div>
          <div style={{ fontSize: 12, color: '#7070A0', marginTop: 4 }}>
            Infinity Radio · accès réservé
          </div>
        </div>

        <label style={labelSx}>Identifiant</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          autoFocus
          style={inputSx}
        />

        <label style={{ ...labelSx, marginTop: 14 }}>Mot de passe</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          style={inputSx}
        />

        {error && (
          <div
            style={{
              marginTop: 16,
              padding: '10px 14px',
              borderRadius: 8,
              background: 'rgba(255,77,109,0.1)',
              border: '1px solid rgba(255,77,109,0.3)',
              color: '#FF4D6D',
              fontSize: 12,
            }}
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy || !username || !password}
          style={{
            width: '100%',
            marginTop: 22,
            padding: '12px',
            borderRadius: 9,
            border: 'none',
            background: busy ? '#3A3A55' : 'linear-gradient(135deg,#6C63FF,#FF4D8D)',
            color: '#fff',
            fontSize: 14,
            fontWeight: 700,
            cursor: busy || !username || !password ? 'not-allowed' : 'pointer',
            opacity: !username || !password ? 0.5 : 1,
            transition: 'opacity .15s',
          }}
        >
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const screenSx: CSSProperties = {
  minHeight: '100vh',
  background: '#07070D',
  color: '#E8E8F4',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
  fontFamily: "'DM Sans',sans-serif",
};

const labelSx: CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 600,
  color: '#7070A0',
  marginBottom: 6,
  textTransform: 'uppercase',
  letterSpacing: '.06em',
};

const inputSx: CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  background: '#0F0F18',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 8,
  color: '#E8E8F4',
  fontSize: 14,
  outline: 'none',
  fontFamily: 'inherit',
};