import { useState } from 'react';
import { useLoader } from '../../hooks/useLoader';
import { api, errorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { ContactMessage } from '../../types';
import { useToast } from '../toast';
import { Btn, Empty, LoadError, Loading, PageHeader } from '../ui';

export default function MessagesPage({ onChange }: { onChange: () => void }) {
  const notify = useToast();
  const { data: items, error, reload, setData: setItems } = useLoader(api.messages.list);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const setRead = async (m: ContactMessage, isRead: boolean) => {
    try {
      const updated = await api.messages.setRead(m.id, isRead);
      setItems((p) => (p ?? []).map((x) => (x.id === m.id ? updated : x)));
      onChange();
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const toggleOpen = (m: ContactMessage) => {
    setOpenId((id) => (id === m.id ? null : m.id));
    if (!m.isRead) void setRead(m, true);
  };

  const del = async (m: ContactMessage) => {
    if (!window.confirm(`Supprimer le message de ${m.name} ?`)) return;
    try {
      await api.messages.remove(m.id);
      setItems((p) => (p ?? []).filter((x) => x.id !== m.id));
      notify('Message supprimé.');
      onChange();
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!items) return <Loading />;

  const unread = items.filter((m) => !m.isRead).length;
  const list = filter === 'unread' ? items.filter((m) => !m.isRead) : items;

  return (
    <div>
      <PageHeader title="Messages" subtitle={`${items.length} message(s) reçu(s) via le formulaire de contact · ${unread} non lu(s)`} />

      <div className="chips">
        <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          Tous
        </button>
        <button aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>
          Non lus ({unread})
        </button>
      </div>

      {list.length === 0 ? (
        <Empty icon="✉️" text={filter === 'unread' ? 'Aucun message non lu.' : 'Aucun message pour le moment.'} />
      ) : (
        <div className="list">
          {list.map((m) => (
            <div key={m.id} className="row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10, borderLeft: m.isRead ? undefined : '3px solid var(--accent)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <button
                  onClick={() => toggleOpen(m)}
                  aria-expanded={openId === m.id}
                  style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0 }}
                >
                  <span className="title" style={{ fontWeight: m.isRead ? 500 : 800 }}>
                    {m.name} <span className="muted small" style={{ fontFamily: 'var(--font-b)', fontWeight: 400 }}>· {m.email}</span>
                  </span>
                  {openId !== m.id && (
                    <div className="muted small" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                      {m.message}
                    </div>
                  )}
                </button>
                <span className="muted small">{formatDate(m.createdAt, true)}</span>
                <div className="actions" style={{ display: 'flex', gap: 8 }}>
                  <a className="btn" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: votre message à Infinity Radio')}`}>
                    Répondre
                  </a>
                  <Btn onClick={() => setRead(m, !m.isRead)}>{m.isRead ? 'Marquer non lu' : 'Marquer lu'}</Btn>
                  <Btn variant="danger" icon aria-label="Supprimer" onClick={() => del(m)}>
                    ✕
                  </Btn>
                </div>
              </div>
              {openId === m.id && (
                <p style={{ whiteSpace: 'pre-wrap', background: 'var(--bg2)', borderRadius: 8, padding: 14, fontSize: 14, lineHeight: 1.6 }}>{m.message}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
