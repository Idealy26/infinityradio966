import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const { Pool } = pg;
const __dirname = dirname(fileURLToPath(import.meta.url));

// PostgreSQL renvoie NUMERIC/BIGINT en string par défaut — on force le number.
pg.types.setTypeParser(20, (v) => parseInt(v, 10));
pg.types.setTypeParser(1700, (v) => parseFloat(v));

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgres://radio:radio@localhost:5432/radio',
  max: 10,
});

export async function query<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  const res = await pool.query(text, params);
  return res.rows as T[];
}

export async function queryOne<T = any>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

/** Crée les tables si besoin, puis insère le compte admin et le contenu initial. */
export async function initDb(): Promise<void> {
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
  await pool.query(schema);
  await seedAdmin();
  await seedContent();
  console.log('[db] schéma prêt');
}

async function seedAdmin(): Promise<void> {
  const username = process.env.ADMIN_USERNAME ?? 'admin';
  const password = process.env.ADMIN_PASSWORD ?? 'admin123';
  const existing = await queryOne('SELECT id FROM admin_users WHERE username = $1', [username]);
  if (existing) return;

  const hash = await bcrypt.hash(password, 10);
  await query(
    `INSERT INTO admin_users (username, password_hash, display_name, role)
     VALUES ($1, $2, $3, 'admin')`,
    [username, hash, 'Administrateur'],
  );
  console.log(`[db] compte admin créé : ${username}`);
}

async function seedContent(): Promise<void> {
  const [{ count }] = await query<{ count: number }>('SELECT COUNT(*)::int AS count FROM stations');
  if (count > 0) return;

  await query(
    `INSERT INTO stations
       (name, genre, description, frequency, stream_url, cover_image, color, listeners, is_live, current_show, sort_order)
     VALUES
       ('Infinity Radio', 'Pop & R&B',
        'Émissions, actualités et musique non-stop depuis Tolagnaro.',
        '96.6 FM', 'https://stream.radioparadise.com/mp3-128',
        'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80',
        '#FF4D6D', 0, true, 'Morning Vibes', 0)`,
  );

  const defaults: Record<string, unknown> = {
    radioName: 'Infinity Radio',
    tagline: 'Émissions, Actualités & Musique',
    frequency: '96.6 FM',
    email: 'contact@infinityradio.fm',
    phone: '+261 34 20 514 92',
    address: 'Tolagnaro, Madagascar',
    foundedYear: '2015',
    streamUrl: 'https://stream.radioparadise.com/mp3-128',
    maxListeners: 5000,
    bitrateMP3: 128,
    bitrateAAC: 96,
    enableLive: true,
    enableAutoDJ: true,
    enableStats: true,
    enableNewsletter: false,
  };

  for (const [key, value] of Object.entries(defaults)) {
    await query(
      `INSERT INTO settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO NOTHING`,
      [key, JSON.stringify(value)],
    );
  }

  console.log('[db] contenu initial inséré');
}