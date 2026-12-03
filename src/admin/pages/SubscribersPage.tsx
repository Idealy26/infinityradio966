import { useState } from 'react';
import { useLoader } from '../../hooks/useLoader';
import { api, errorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { Subscriber } from '../../types';
import { useToast } from '../toast';
import { Btn, Empty, LoadError, Loading, PageHeader } from '../ui';

export default function SubscribersPage() {
  const notify = useToast();
  const { data: items, error, reload, setData: setItems } = useLoader(api.subscribers.list);
  const [search, setSearch] = useState('');

  const del = async (s: Subscriber) => {
    if (!window.confirm(`Désinscrire ${s.email} ?`)) return;
    try {
      await api.subscribers.remove(s.id);
      setItems((p) => (p ?? []).filter((x) => x.id !== s.id));
      notify('Abonné désinscrit.');
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const copyAll = async () => {
    if (!items?.length) return;
    try {
      await navigator.clipboard.writeText(items.map((s) => s.email).join(', '));
      notify('Adresses copiées dans le presse-papiers.');
    } catch {
      notify('Copie impossible dans ce navigateur.', 'error');
    }
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!items) return <Loading />;

  const q = search.trim().toLowerCase();
  const list = q ? items.filter((s) => s.email.includes(q)) : items;

  return (
    <div>
      <PageHeader title="Newsletter" subtitle={`${items.length} abonné(s). Exportez la liste vers votre outil d'envoi (Brevo, Mailchimp…).`}>
        <Btn onClick={copyAll} disabled={!items.length}>
          📋 Copier les emails
        </Btn>
        <a className="btn primary" href={api.subscribers.csvUrl} download>
          ⬇ Exporter en CSV
        </a>
      </PageHeader>

      {items.length > 0 && (
        <input
          className="a-input"
          type="search"
          placeholder="🔍 Rechercher une adresse…"
          aria-label="Rechercher une adresse"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: 20 }}
        />
      )}

      {list.length === 0 ? (
        <Empty icon="📬" text={q ? 'Aucune adresse correspondante.' : "Aucun abonné. Activez la newsletter dans les Paramètres pour afficher le formulaire sur l'accueil."} />
      ) : (
        <div className="a-card" style={{ padding: 0 }}>
          {list.map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderTop: i ? '1px solid var(--border)' : 'none' }}>
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.email}</span>
              <span className="muted small">{formatDate(s.createdAt)}</span>
              <Btn variant="danger" icon aria-label="Désinscrire" onClick={() => del(s)}>
                ✕
              </Btn>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
