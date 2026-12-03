import 'dotenv/config';
import { resolve } from 'node:path';

const env = process.env;
const isProd = env.NODE_ENV === 'production';

function bool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}

function fail(message: string): never {
  console.error(`[config] ${message}`);
  process.exit(1);
}

const jwtSecret = env.JWT_SECRET ?? '';
if (isProd && jwtSecret.length < 32) {
  fail('JWT_SECRET doit faire au moins 32 caractères en production.');
}

if (!env.DATABASE_URL) {
  fail('DATABASE_URL manquant (voir .env.example).');
}

export const config = {
  isProd,
  port: Number(env.PORT) || 3001,
  databaseUrl: env.DATABASE_URL,
  databaseSsl: bool(env.DATABASE_SSL, false),
  jwtSecret: jwtSecret || 'dev-only-secret-ne-pas-utiliser-en-production',
  adminUsername: env.ADMIN_USERNAME || 'admin',
  adminPassword: env.ADMIN_PASSWORD ?? '',
  /** false = pas de proxy ; un nombre = nombre de proxys de confiance */
  trustProxy: env.TRUST_PROXY && env.TRUST_PROXY !== '0' ? Number(env.TRUST_PROXY) || 1 : false,
  cookieSecure: bool(env.COOKIE_SECURE, isProd),
  uploadDir: resolve(env.UPLOAD_DIR || './uploads'),
  /** Durée d'une session admin */
  sessionDays: 7,
} as const;
