import { useCallback, useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { api } from '../lib/api';
import type { AdminUser } from '../types';
import AccountPage from './pages/AccountPage';
import DashboardPage from './pages/DashboardPage';
import MessagesPage from './pages/MessagesPage';
import NewsPage from './pages/NewsPage';
import SchedulePage from './pages/SchedulePage';
import SettingsPage from './pages/SettingsPage';
import ShowsPage from './pages/ShowsPage';
import StationsPage from './pages/StationsPage';
import SubscribersPage from './pages/SubscribersPage';
import TeamPage from './pages/TeamPage';
import UsersPage from './pages/UsersPage';
import { Btn } from './ui';

interface NavItem {
  to: string;
  icon: string;
  label: string;
  adminOnly?: boolean;
  badge?: 'messages';
}

const NAV: { section?: string; items: NavItem[] }[] = [
  { items: [{ to: '', icon: '▦', label: 'Tableau de bord' }] },
  {
    section: 'Contenu',
    items: [
      { to: 'antenne', icon: '📡', label: 'Antenne' },
      { to: 'emissions', icon: '🎙️', label: 'Émissions' },
      { to: 'grille', icon: '📅', label: 'Grille horaire' },
      { to: 'actualites', icon: '📰', label: 'Actualités' },
      { to: 'equipe', icon: '👥', label: 'Équipe' },
    ],
  },
  {
    section: 'Public',
    items: [
      { to: 'messages', icon: '✉️', label: 'Messages', badge: 'messages' },
      { to: 'newsletter', icon: '📬', label: 'Newsletter' },
    ],
  },
  {
    section: 'Configuration',
    items: [
      { to: 'parametres', icon: '⚙️', label: 'Paramètres', adminOnly: true },
      { to: 'comptes', icon: '🔐', label: 'Comptes', adminOnly: true },
      { to: 'mon-compte', icon: '👤', label: 'Mon compte' },
    ],
  },
];

export default function AdminLayout({
  user,
  onUserChange,
  onLogout,
}: {
  user: AdminUser;
  onUserChange: (u: AdminUser) => void;
  onLogout: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const { pathname } = useLocation();
  const isAdmin = user.role === 'admin';

  const refreshUnread = useCallback(() => {
    api.stats
      .overview()
      .then((s) => setUnread(s.unreadMessages))
      .catch(() => undefined);
  }, []);

  // Compteur de messages non lus, rafraîchi à chaque changement de page
  useEffect(refreshUnread, [refreshUnread, pathname]);

  return (
    <div className="admin">
      <div className="admin-topbar">
        <Btn icon onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">
          ☰
        </Btn>
        <strong style={{ fontFamily: 'var(--font-d)' }}>Infinity Radio · Admin</strong>
      </div>

      {menuOpen && <div className="admin-backdrop" onClick={() => setMenuOpen(false)} />}

      <aside className={`admin-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="admin-brand">
          <div className="admin-brand-logo">📻</div>
          <div style={{ minWidth: 0 }}>
            <strong>Infinity Radio</strong>
            <span className="muted" style={{ fontSize: 10 }}>
              Administration
            </span>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Administration">
          {NAV.map((group, gi) => {
            const items = group.items.filter((i) => !i.adminOnly || isAdmin);
            if (items.length === 0) return null;
            return (
              <div key={gi} style={{ display: 'contents' }}>
                {group.section && <div className="admin-nav-section">{group.section}</div>}
                {items.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.to === ''} onClick={() => setMenuOpen(false)}>
                    <span aria-hidden="true">{item.icon}</span>
                    {item.label}
                    {item.badge === 'messages' && unread > 0 && <span className="count">{unread}</span>}
                  </NavLink>
                ))}
              </div>
            );
          })}
          <div className="admin-nav-section" />
          <a href="/" target="_blank" rel="noopener">
            <span aria-hidden="true">↗</span> Voir le site
          </a>
        </nav>

        <div className="admin-user">
          <div>
            <strong>{user.displayName}</strong>
            <span className="muted small">{isAdmin ? 'Administrateur' : 'Éditeur'}</span>
          </div>
          <Btn icon onClick={onLogout} title="Se déconnecter" aria-label="Se déconnecter">
            ⏻
          </Btn>
        </div>
      </aside>

      <main className="admin-main">
        <div className="fade-in" key={pathname}>
          <Routes>
            <Route index element={<DashboardPage />} />
            <Route path="antenne" element={<StationsPage />} />
            <Route path="emissions" element={<ShowsPage />} />
            <Route path="grille" element={<SchedulePage />} />
            <Route path="actualites" element={<NewsPage />} />
            <Route path="equipe" element={<TeamPage />} />
            <Route path="messages" element={<MessagesPage onChange={refreshUnread} />} />
            <Route path="newsletter" element={<SubscribersPage />} />
            {isAdmin && <Route path="parametres" element={<SettingsPage />} />}
            {isAdmin && <Route path="comptes" element={<UsersPage currentUserId={user.id} />} />}
            <Route path="mon-compte" element={<AccountPage user={user} onUserChange={onUserChange} />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
