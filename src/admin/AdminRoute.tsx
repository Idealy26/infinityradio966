import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, errorMessage, SESSION_EXPIRED_EVENT } from '../lib/api';
import type { AdminUser } from '../types';
import './admin.css';
import AdminLayout from './AdminLayout';
import { ToastProvider } from './ui';

/**
 * Point d'entrée de /admin : vérifie la session, affiche la connexion si besoin,
 * puis la console. Une session expirée en cours d'utilisation ramène au login.
 */
export default function AdminRoute() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    document.title = 'Administration · Infinity Radio';
    api.auth
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setExpired(true);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const logout = useCallback(async () => {
    await api.auth.logout().catch(() => undefined);
    setUser(null);
    setExpired(false);
  }, []);

  if (checking) {
    return (
      <div className="login">
        <div className="spinner-a" style={{ borderColor: 'rgba(255,255,255,.12)', borderTopColor: '#6C63FF' }} />
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        notice={expired ? 'Votre session a expiré, reconnectez-vous.' : null}
        onSuccess={(u) => {
          setExpired(false);
          setUser(u);
        }}
      />
    );
  }

  return (
    <ToastProvider>
      <AdminLayout user={user} onUserChange={setUser} onLogout={logout} />
    </ToastProvider>
  );
}

function LoginScreen({ onSuccess, notice }: { onSuccess: (u: AdminUser) => void; notice: string | null }) {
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
      setError(errorMessage(err, 'Connexion impossible'));
      setBusy(false);
    }
  };

  return (
    <div className="admin login">
      <form onSubmit={submit}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div className="admin-brand-logo" style={{ width: 48, height: 48, fontSize: 22, margin: '0 auto 14px', borderRadius: 14 }}>
            📻
          </div>
          <h1 style={{ fontWeight: 800, fontSize: 19 }}>Console d'administration</h1>
          <div className="muted small" style={{ marginTop: 4 }}>
            Infinity Radio · accès réservé
          </div>
        </div>

        {notice && !error && <div className="error" style={{ marginTop: 0, marginBottom: 16, color: 'var(--amber)', borderColor: 'rgba(255,184,0,.3)', background: 'rgba(255,184,0,.08)' }}>{notice}</div>}

        <div className="field">
          <label htmlFor="login-user">Identifiant</label>
          <input id="login-user" className="a-input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus required />
        </div>
        <div className="field">
          <label htmlFor="login-pass">Mot de passe</label>
          <input
            id="login-pass"
            className="a-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn primary"
          disabled={busy || !username || !password}
          style={{ width: '100%', marginTop: 22, padding: 12, fontSize: 14, background: 'linear-gradient(135deg,#6C63FF,#FF4D8D)', border: 'none' }}
        >
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
        <a href="/" className="muted small" style={{ display: 'block', textAlign: 'center', marginTop: 18 }}>
          ← Retour au site
        </a>
      </form>
    </div>
  );
}
