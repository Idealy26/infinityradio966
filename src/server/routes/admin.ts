import { Router } from 'express';
import type { AdminUserInput, Settings } from '../../types.js';
import {
  clearSessionCookie,
  rateLimit,
  requireAuth,
  requireRole,
  setSessionCookie,
} from '../auth.js';
import { HttpError, idParam, notFound, wrap } from '../http.js';
import {
  newsSchema,
  settingsSchema,
  showSchema,
  slotSchema,
  stationSchema,
  teamSchema,
  userSchema,
} from '../schemas.js';
import type { Schema } from '../validation.js';
import { validate } from '../validation.js';
import * as store from '../storage.js';
import { handleUpload, rawImageBody } from '../uploads.js';

// ── Authentification ────────────────────────────────────────────────────────
export const authRouter = Router();

authRouter.post(
  '/login',
  rateLimit('login', 10, 15 * 60 * 1000, 'Trop de tentatives de connexion, réessayez dans 15 minutes'),
  wrap(async (req, res) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      throw new HttpError(400, 'Identifiant et mot de passe requis');
    }
    const result = await store.users.verify(username.trim(), password);
    if (!result) throw new HttpError(401, 'Identifiant ou mot de passe incorrect');
    setSessionCookie(res, result.user.id, result.tokenVersion);
    res.json(result.user);
  }),
);

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

authRouter.put('/profile', requireAuth, wrap(async (req, res) => {
  const { displayName } = validate<AdminUserInput>({ displayName: userSchema.displayName }, req.body, 'update');
  res.json(await store.users.update(req.user!.id, { displayName }));
}));

authRouter.put('/password', requireAuth, wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    throw new HttpError(400, 'Champs manquants');
  }
  if (newPassword.length < 10) throw new HttpError(400, 'Le nouveau mot de passe doit faire 10 caractères minimum');
  const version = await store.users.changeOwnPassword(req.user!.id, currentPassword, newPassword);
  // Les autres sessions sont révoquées ; celle-ci reçoit un nouveau jeton
  setSessionCookie(res, req.user!.id, version);
  res.status(204).end();
}));

// ── Console d'administration ────────────────────────────────────────────────
export const adminRouter = Router();
adminRouter.use(requireAuth);

interface CrudStore<T> {
  list: () => Promise<T[]>;
  create: (d: never) => Promise<T>;
  update: (id: string, d: never) => Promise<T | null>;
  remove: (id: string) => Promise<boolean>;
}

/** Monte GET / POST / PUT / DELETE pour une ressource. */
function crud<T>(path: string, label: string, schema: Schema, s: CrudStore<T>) {
  adminRouter.get(`/${path}`, wrap(async (_req, res) => res.json(await s.list())));

  adminRouter.post(`/${path}`, wrap(async (req, res) => {
    const data = validate(schema, req.body, 'create');
    res.status(201).json(await s.create(data as never));
  }));

  adminRouter.put(`/${path}/:id`, wrap(async (req, res) => {
    const data = validate(schema, req.body, 'update');
    const item = await s.update(idParam(req, label), data as never);
    if (!item) throw notFound(label);
    res.json(item);
  }));

  adminRouter.delete(`/${path}/:id`, wrap(async (req, res) => {
    if (!(await s.remove(idParam(req, label)))) throw notFound(label);
    res.status(204).end();
  }));
}

crud('stations', 'Station', stationSchema, store.stations);
crud('shows', 'Émission', showSchema, { ...store.shows, list: () => store.shows.list(false) });
crud('news', 'Article', newsSchema, { ...store.news, list: () => store.news.list(false) });
crud('schedule', 'Créneau', slotSchema, store.schedule);
crud('team', 'Membre', teamSchema, store.team);

// ── Paramètres ──────────────────────────────────────────────────────────────
adminRouter.get('/settings', wrap(async (_req, res) => res.json(await store.settings.get())));

adminRouter.put('/settings', requireRole('admin'), wrap(async (req, res) => {
  const data = validate<Settings>(settingsSchema, req.body, 'update');
  res.json(await store.settings.update(data));
}));

// ── Messages de contact ─────────────────────────────────────────────────────
adminRouter.get('/messages', wrap(async (_req, res) => res.json(await store.messages.list())));

adminRouter.patch('/messages/:id', wrap(async (req, res) => {
  const isRead = req.body?.isRead;
  if (typeof isRead !== 'boolean') throw new HttpError(400, 'isRead attendu');
  const msg = await store.messages.setRead(idParam(req, 'Message'), isRead);
  if (!msg) throw notFound('Message');
  res.json(msg);
}));

adminRouter.delete('/messages/:id', wrap(async (req, res) => {
  if (!(await store.messages.remove(idParam(req, 'Message')))) throw notFound('Message');
  res.status(204).end();
}));

// ── Newsletter ──────────────────────────────────────────────────────────────
adminRouter.get('/subscribers', wrap(async (_req, res) => res.json(await store.subscribers.list())));

adminRouter.get('/subscribers.csv', wrap(async (_req, res) => {
  const list = await store.subscribers.list();
  const csv = ['email,date_inscription', ...list.map((s) => `${s.email},${s.createdAt}`)].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="abonnes-newsletter.csv"');
  res.send('﻿' + csv);
}));

adminRouter.delete('/subscribers/:id', wrap(async (req, res) => {
  if (!(await store.subscribers.remove(idParam(req, 'Abonné')))) throw notFound('Abonné');
  res.status(204).end();
}));

// ── Statistiques ────────────────────────────────────────────────────────────
adminRouter.get('/stats/overview', wrap(async (_req, res) => res.json(await store.stats.overview())));

adminRouter.get('/stats/listeners', wrap(async (req, res) => {
  const hours = Math.min(Math.max(Number(req.query.hours) || 24, 1), 24 * 90);
  res.json(await store.stats.listenerHistory(hours));
}));

// ── Envoi d'images ──────────────────────────────────────────────────────────
adminRouter.post('/uploads', rawImageBody, wrap(handleUpload));

// ── Comptes (administrateurs uniquement) ────────────────────────────────────
adminRouter.get('/users', requireRole('admin'), wrap(async (_req, res) => res.json(await store.users.list())));

adminRouter.post('/users', requireRole('admin'), wrap(async (req, res) => {
  const data = validate<AdminUserInput>(userSchema, req.body, 'create');
  res.status(201).json(await store.users.create(data));
}));

adminRouter.put('/users/:id', requireRole('admin'), wrap(async (req, res) => {
  const id = idParam(req, 'Compte');
  const data = validate<AdminUserInput>(userSchema, req.body, 'update');
  if (id === req.user!.id && (data.isActive === false || (data.role && data.role !== 'admin'))) {
    throw new HttpError(400, 'Vous ne pouvez pas désactiver ni rétrograder votre propre compte');
  }
  const user = await store.users.update(id, data);
  if (!user) throw notFound('Compte');
  res.json(user);
}));

adminRouter.delete('/users/:id', requireRole('admin'), wrap(async (req, res) => {
  const id = idParam(req, 'Compte');
  if (id === req.user!.id) throw new HttpError(400, 'Vous ne pouvez pas supprimer votre propre compte');
  if (!(await store.users.remove(id))) throw notFound('Compte');
  res.status(204).end();
}));
