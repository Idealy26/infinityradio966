import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AdminUser, UserRole } from '../types.js';
import { config } from './config.js';
import { HttpError } from './http.js';
import * as store from './storage.js';

export const COOKIE = 'radio_session';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AdminUser;
    }
  }
}

interface TokenPayload {
  sub: string;
  v: number;
}

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: config.cookieSecure,
  path: '/',
});

export function setSessionCookie(res: Response, userId: string, tokenVersion: number) {
  const token = jwt.sign({ sub: userId, v: tokenVersion } satisfies TokenPayload, config.jwtSecret, {
    expiresIn: `${config.sessionDays}d`,
  });
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: config.sessionDays * 86_400_000 });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(COOKIE, cookieOptions());
}

/** Lit la session si elle existe ; ne bloque jamais la requête. */
export async function loadSession(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
    const user = await store.users.getSession(payload.sub, payload.v ?? 0);
    if (user) req.user = user;
  } catch {
    // jeton expiré ou invalide : on continue en anonyme
  }
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, 'Session expirée, reconnectez-vous'));
  next();
}

export const requireRole = (role: UserRole) => (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) return next(new HttpError(401, 'Session expirée, reconnectez-vous'));
  if (role === 'admin' && req.user.role !== 'admin') {
    return next(new HttpError(403, 'Réservé aux administrateurs'));
  }
  next();
};

/**
 * Limiteur de débit en mémoire (suffisant pour une instance unique).
 * Clé = IP + nom de la règle.
 */
export function rateLimit(name: string, max: number, windowMs: number, message: string) {
  const hits = new Map<string, { count: number; reset: number }>();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, windowMs).unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${name}:${req.ip}`;
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.reset <= now) {
      hits.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count++;
    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.reset - now) / 1000));
      return next(new HttpError(429, message));
    }
    next();
  };
}
