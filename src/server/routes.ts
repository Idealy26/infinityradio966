import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import * as store from './storage.js';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-a-changer';
const COOKIE = 'radio_token';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/** Middleware : refuse la requête si le cookie JWT est absent ou invalide. */
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ error: 'Non authentifié' });
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Session expirée' });
  }
}

/**
 * Express 5 type `req.params[x]` en `string | string[]` (paramètres répétables).
 * Nos routes n'utilisent que des paramètres simples : on les ramène à `string`.
 */
type Req = Request<Record<string, string>>;

/** Enveloppe async → renvoie une 500 propre au lieu d'un crash. */
const wrap =
  (fn: (req: Req, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response) => {
    fn(req as unknown as Req, res).catch((err) => {
      console.error('[api]', err);
      if (!res.headersSent) res.status(500).json({ error: 'Erreur serveur' });
    });
  };

export const router = Router();

// ── Auth ────────────────────────────────────────────────────────────────────
router.post('/auth/login', wrap(async (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) return res.status(400).json({ error: 'Identifiants manquants' });

  const user = await store.users.verify(username, password);
  if (!user) return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect' });

  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE,
  });
  res.json(user);
}));

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE);
  res.json({ ok: true });
});

router.get('/auth/me', requireAuth, wrap(async (req, res) => {
  const user = await store.users.get(req.userId!);
  if (!user) return res.status(401).json({ error: 'Non authentifié' });
  res.json(user);
}));

// ── Stations ────────────────────────────────────────────────────────────────
router.get('/stations', wrap(async (_req, res) => res.json(await store.stations.list())));

router.get('/stations/:id', wrap(async (req, res) => {
  const s = await store.stations.get(req.params.id);
  return s ? res.json(s) : res.status(404).json({ error: 'Station introuvable' });
}));

router.post('/stations', requireAuth, wrap(async (req, res) =>
  res.status(201).json(await store.stations.create(req.body))));

router.put('/stations/:id', requireAuth, wrap(async (req, res) => {
  const s = await store.stations.update(req.params.id, req.body);
  return s ? res.json(s) : res.status(404).json({ error: 'Station introuvable' });
}));

router.delete('/stations/:id', requireAuth, wrap(async (req, res) => {
  const ok = await store.stations.remove(req.params.id);
  return ok ? res.status(204).end() : res.status(404).json({ error: 'Station introuvable' });
}));

// ── Émissions ───────────────────────────────────────────────────────────────
router.get('/shows', wrap(async (req, res) =>
  res.json(await store.shows.list(req.query.active === 'true'))));

router.post('/shows', requireAuth, wrap(async (req, res) =>
  res.status(201).json(await store.shows.create(req.body))));

router.put('/shows/:id', requireAuth, wrap(async (req, res) => {
  const s = await store.shows.update(req.params.id, req.body);
  return s ? res.json(s) : res.status(404).json({ error: 'Émission introuvable' });
}));

router.delete('/shows/:id', requireAuth, wrap(async (req, res) => {
  const ok = await store.shows.remove(req.params.id);
  return ok ? res.status(204).end() : res.status(404).json({ error: 'Émission introuvable' });
}));

// ── Actualités ──────────────────────────────────────────────────────────────
router.get('/news', wrap(async (req, res) =>
  res.json(await store.news.list(req.query.published === 'true'))));

router.get('/news/:id', wrap(async (req, res) => {
  const n = await store.news.get(req.params.id);
  if (!n) return res.status(404).json({ error: 'Article introuvable' });
  if (n.status === 'published') await store.news.incrementViews(n.id);
  res.json(n);
}));

router.post('/news', requireAuth, wrap(async (req, res) =>
  res.status(201).json(await store.news.create(req.body))));

router.put('/news/:id', requireAuth, wrap(async (req, res) => {
  const n = await store.news.update(req.params.id, req.body);
  return n ? res.json(n) : res.status(404).json({ error: 'Article introuvable' });
}));

router.delete('/news/:id', requireAuth, wrap(async (req, res) => {
  const ok = await store.news.remove(req.params.id);
  return ok ? res.status(204).end() : res.status(404).json({ error: 'Article introuvable' });
}));

// ── Grille horaire ──────────────────────────────────────────────────────────
router.get('/schedule', wrap(async (_req, res) => res.json(await store.schedule.list())));

router.post('/schedule', requireAuth, wrap(async (req, res) =>
  res.status(201).json(await store.schedule.create(req.body))));

router.put('/schedule/:id', requireAuth, wrap(async (req, res) => {
  const s = await store.schedule.update(req.params.id, req.body);
  return s ? res.json(s) : res.status(404).json({ error: 'Créneau introuvable' });
}));

router.delete('/schedule/:id', requireAuth, wrap(async (req, res) => {
  const ok = await store.schedule.remove(req.params.id);
  return ok ? res.status(204).end() : res.status(404).json({ error: 'Créneau introuvable' });
}));

// ── Équipe ──────────────────────────────────────────────────────────────────
router.get('/team', wrap(async (_req, res) => res.json(await store.team.list())));

router.post('/team', requireAuth, wrap(async (req, res) =>
  res.status(201).json(await store.team.create(req.body))));

router.put('/team/:id', requireAuth, wrap(async (req, res) => {
  const m = await store.team.update(req.params.id, req.body);
  return m ? res.json(m) : res.status(404).json({ error: 'Membre introuvable' });
}));

router.delete('/team/:id', requireAuth, wrap(async (req, res) => {
  const ok = await store.team.remove(req.params.id);
  return ok ? res.status(204).end() : res.status(404).json({ error: 'Membre introuvable' });
}));

// ── Paramètres ──────────────────────────────────────────────────────────────
router.get('/settings', wrap(async (_req, res) => res.json(await store.settings.getAll())));

router.put('/settings', requireAuth, wrap(async (req, res) =>
  res.json(await store.settings.setMany(req.body))));

// ── Statistiques ────────────────────────────────────────────────────────────
router.get('/stats/overview', requireAuth, wrap(async (_req, res) =>
  res.json(await store.stats.overview())));

router.get('/stats/listeners', requireAuth, wrap(async (req, res) =>
  res.json(await store.stats.listenerHistory(Number(req.query.hours) || 12))));

export { requireAuth };