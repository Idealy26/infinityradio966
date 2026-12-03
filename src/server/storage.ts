import bcrypt from 'bcryptjs';
import { DEFAULT_SETTINGS } from '../types.js';
import type {
  AdminUser,
  AdminUserInput,
  ContactMessage,
  ListenerPoint,
  NewsInput,
  NewsItem,
  ScheduleSlot,
  ScheduleSlotInput,
  Settings,
  Show,
  ShowInput,
  Station,
  StationInput,
  StatsOverview,
  Subscriber,
  TeamMember,
  TeamMemberInput,
  UserRole,
} from '../types.js';
import { query, queryOne, transaction } from './db.js';
import type { Row } from './db.js';
import { HttpError } from './http.js';

const BCRYPT_ROUNDS = 12;
const iso = (d: unknown) => (d ? new Date(d as string).toISOString() : null);

/**
 * Construit un UPDATE ne touchant que les champs fournis.
 * `columns` associe chaque clé camelCase à sa colonne SQL.
 */
async function updateRow(
  table: string,
  columns: Record<string, string>,
  id: string,
  data: Record<string, unknown>,
  touchUpdatedAt = true,
): Promise<Row | null> {
  const sets: string[] = [];
  const values: unknown[] = [id];
  for (const [key, column] of Object.entries(columns)) {
    if (data[key] === undefined) continue;
    values.push(data[key]);
    sets.push(`${column} = $${values.length}`);
  }
  if (touchUpdatedAt) sets.push('updated_at = now()');
  if (sets.length === 0) return queryOne(`SELECT * FROM ${table} WHERE id = $1`, [id]);
  return queryOne(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = $1 RETURNING *`, values);
}

async function removeRow(table: string, id: string): Promise<boolean> {
  const rows = await query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [id]);
  return rows.length > 0;
}

// ── Stations ────────────────────────────────────────────────────────────────
const STATION_COLS = {
  name: 'name', genre: 'genre', description: 'description', frequency: 'frequency',
  streamUrl: 'stream_url', coverImage: 'cover_image', color: 'color', listeners: 'listeners',
  isLive: 'is_live', currentShow: 'current_show', sortOrder: 'sort_order',
};

const toStation = (r: Row): Station => ({
  id: r.id,
  name: r.name,
  genre: r.genre,
  description: r.description,
  frequency: r.frequency,
  streamUrl: r.stream_url,
  coverImage: r.cover_image,
  color: r.color,
  listeners: r.listeners,
  isLive: r.is_live,
  currentShow: r.current_show,
  sortOrder: r.sort_order,
});

export const stations = {
  async list(): Promise<Station[]> {
    return (await query('SELECT * FROM stations ORDER BY sort_order, created_at')).map(toStation);
  },

  async create(d: Partial<StationInput>): Promise<Station> {
    const row = await queryOne(
      `INSERT INTO stations
         (name, genre, description, frequency, stream_url, cover_image, color, listeners, is_live, current_show, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [d.name, d.genre ?? '', d.description ?? '', d.frequency ?? '', d.streamUrl ?? '', d.coverImage ?? '',
       d.color ?? '#FF4D6D', d.listeners ?? 0, d.isLive ?? true, d.currentShow ?? null, d.sortOrder ?? 0],
    );
    return toStation(row!);
  },

  async update(id: string, d: Partial<StationInput>): Promise<Station | null> {
    const row = await updateRow('stations', STATION_COLS, id, d);
    return row ? toStation(row) : null;
  },

  remove: (id: string) => removeRow('stations', id),
};

// ── Émissions ───────────────────────────────────────────────────────────────
const SHOW_COLS = {
  title: 'title', host: 'host', description: 'description', schedule: 'schedule',
  imageUrl: 'image_url', category: 'category', duration: 'duration', isActive: 'is_active',
  avgListeners: 'avg_listeners',
};

const toShow = (r: Row): Show => ({
  id: r.id,
  title: r.title,
  host: r.host,
  description: r.description,
  schedule: r.schedule,
  imageUrl: r.image_url,
  category: r.category,
  duration: r.duration,
  isActive: r.is_active,
  avgListeners: r.avg_listeners,
});

export const shows = {
  async list(onlyActive = false): Promise<Show[]> {
    const where = onlyActive ? 'WHERE is_active = true' : '';
    return (await query(`SELECT * FROM shows ${where} ORDER BY created_at`)).map(toShow);
  },

  async create(d: Partial<ShowInput>): Promise<Show> {
    const row = await queryOne(
      `INSERT INTO shows (title, host, description, schedule, image_url, category, duration, is_active, avg_listeners)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [d.title, d.host ?? '', d.description ?? '', d.schedule ?? '', d.imageUrl ?? '',
       d.category ?? 'emission', d.duration ?? '', d.isActive ?? true, d.avgListeners ?? 0],
    );
    return toShow(row!);
  },

  async update(id: string, d: Partial<ShowInput>): Promise<Show | null> {
    const row = await updateRow('shows', SHOW_COLS, id, d);
    return row ? toShow(row) : null;
  },

  remove: (id: string) => removeRow('shows', id),
};

// ── Actualités ──────────────────────────────────────────────────────────────
const NEWS_COLS = {
  title: 'title', excerpt: 'excerpt', content: 'content', category: 'category',
  imageUrl: 'image_url', readTime: 'read_time', status: 'status', publishedAt: 'published_at',
};

const toNews = (r: Row): NewsItem => ({
  id: r.id,
  title: r.title,
  excerpt: r.excerpt,
  content: r.content,
  category: r.category,
  imageUrl: r.image_url,
  readTime: r.read_time,
  status: r.status,
  views: r.views,
  publishedAt: iso(r.published_at)!,
});

/** Un article est visible du public s'il est publié et que sa date est passée. */
const PUBLIC_NEWS = "status = 'published' AND published_at <= now()";

export const news = {
  async list(onlyPublic = false): Promise<NewsItem[]> {
    const where = onlyPublic ? `WHERE ${PUBLIC_NEWS}` : '';
    return (await query(`SELECT * FROM news ${where} ORDER BY published_at DESC`)).map(toNews);
  },

  async getPublic(id: string): Promise<NewsItem | null> {
    const row = await queryOne(
      `UPDATE news SET views = views + 1 WHERE id = $1 AND ${PUBLIC_NEWS} RETURNING *`,
      [id],
    );
    return row ? toNews(row) : null;
  },

  async create(d: Partial<NewsInput>): Promise<NewsItem> {
    const row = await queryOne(
      `INSERT INTO news (title, excerpt, content, category, image_url, read_time, status, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [d.title, d.excerpt ?? '', d.content ?? '', d.category ?? 'Monde', d.imageUrl ?? '',
       d.readTime ?? 3, d.status ?? 'draft', d.publishedAt ?? new Date().toISOString()],
    );
    return toNews(row!);
  },

  async update(id: string, d: Partial<NewsInput>): Promise<NewsItem | null> {
    const row = await updateRow('news', NEWS_COLS, id, d);
    return row ? toNews(row) : null;
  },

  remove: (id: string) => removeRow('news', id),
};

// ── Grille horaire ──────────────────────────────────────────────────────────
const SLOT_COLS = {
  showId: 'show_id', title: 'title', host: 'host', day: 'day',
  startHour: 'start_hour', endHour: 'end_hour', color: 'color',
};

const toSlot = (r: Row): ScheduleSlot => ({
  id: r.id,
  showId: r.show_id,
  title: r.title,
  host: r.host,
  day: r.day,
  startHour: r.start_hour,
  endHour: r.end_hour,
  color: r.color,
});

/** Refuse un créneau qui chevauche un autre le même jour. */
async function assertNoOverlap(day: number, start: number, end: number, excludeId: string | null) {
  if (end <= start) throw new HttpError(400, "L'heure de fin doit être après l'heure de début");
  const clash = await queryOne<{ title: string; start_hour: number; end_hour: number }>(
    `SELECT title, start_hour, end_hour FROM schedule_slots
     WHERE day = $1 AND start_hour < $3 AND end_hour > $2 AND ($4::uuid IS NULL OR id <> $4)
     LIMIT 1`,
    [day, start, end, excludeId],
  );
  if (clash) {
    throw new HttpError(409, `Chevauchement avec « ${clash.title} » (${clash.start_hour}h–${clash.end_hour}h)`);
  }
}

export const schedule = {
  async list(): Promise<ScheduleSlot[]> {
    return (await query('SELECT * FROM schedule_slots ORDER BY day, start_hour')).map(toSlot);
  },

  async create(d: Partial<ScheduleSlotInput>): Promise<ScheduleSlot> {
    await assertNoOverlap(d.day!, d.startHour!, d.endHour!, null);
    const row = await queryOne(
      `INSERT INTO schedule_slots (show_id, title, host, day, start_hour, end_hour, color)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [d.showId ?? null, d.title, d.host ?? '', d.day, d.startHour, d.endHour, d.color ?? '#6C63FF'],
    );
    return toSlot(row!);
  },

  async update(id: string, d: Partial<ScheduleSlotInput>): Promise<ScheduleSlot | null> {
    const current = await queryOne('SELECT * FROM schedule_slots WHERE id = $1', [id]);
    if (!current) return null;
    await assertNoOverlap(
      d.day ?? current.day,
      d.startHour ?? current.start_hour,
      d.endHour ?? current.end_hour,
      id,
    );
    const row = await updateRow('schedule_slots', SLOT_COLS, id, d, false);
    return row ? toSlot(row) : null;
  },

  remove: (id: string) => removeRow('schedule_slots', id),
};

// ── Équipe ──────────────────────────────────────────────────────────────────
const TEAM_COLS = { name: 'name', role: 'role', emoji: 'emoji', color: 'color', sortOrder: 'sort_order' };

const toTeam = (r: Row): TeamMember => ({
  id: r.id,
  name: r.name,
  role: r.role,
  emoji: r.emoji,
  color: r.color,
  sortOrder: r.sort_order,
});

export const team = {
  async list(): Promise<TeamMember[]> {
    return (await query('SELECT * FROM team_members ORDER BY sort_order, name')).map(toTeam);
  },

  async create(d: Partial<TeamMemberInput>): Promise<TeamMember> {
    const row = await queryOne(
      `INSERT INTO team_members (name, role, emoji, color, sort_order)
       VALUES ($1,$2,$3,$4,COALESCE($5, (SELECT COALESCE(MAX(sort_order) + 1, 0) FROM team_members)))
       RETURNING *`,
      [d.name, d.role ?? '', d.emoji || '🎙️', d.color ?? '#A29BFE', d.sortOrder ?? null],
    );
    return toTeam(row!);
  },

  async update(id: string, d: Partial<TeamMemberInput>): Promise<TeamMember | null> {
    const row = await updateRow('team_members', TEAM_COLS, id, d, false);
    return row ? toTeam(row) : null;
  },

  remove: (id: string) => removeRow('team_members', id),
};

// ── Paramètres ──────────────────────────────────────────────────────────────
export const settings = {
  async get(): Promise<Settings> {
    const rows = await query<{ key: string; value: unknown }>('SELECT key, value FROM settings');
    const result: Settings = { ...DEFAULT_SETTINGS };
    for (const { key, value } of rows) {
      if (key in DEFAULT_SETTINGS) (result as unknown as Record<string, unknown>)[key] = value;
    }
    return result;
  },

  async update(patch: Partial<Settings>): Promise<Settings> {
    await transaction(async (client) => {
      for (const [key, value] of Object.entries(patch)) {
        await client.query(
          `INSERT INTO settings (key, value) VALUES ($1, $2)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
          [key, JSON.stringify(value)],
        );
      }
    });
    return settings.get();
  },
};

// ── Messages de contact ─────────────────────────────────────────────────────
const toMessage = (r: Row): ContactMessage => ({
  id: r.id,
  name: r.name,
  email: r.email,
  message: r.message,
  isRead: r.is_read,
  createdAt: iso(r.created_at)!,
});

export const messages = {
  async list(): Promise<ContactMessage[]> {
    return (await query('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 500')).map(toMessage);
  },

  async create(d: { name: string; email: string; message: string }, ip: string | undefined): Promise<void> {
    await query('INSERT INTO contact_messages (name, email, message, ip) VALUES ($1,$2,$3,$4)', [
      d.name, d.email, d.message, ip ?? null,
    ]);
  },

  async setRead(id: string, isRead: boolean): Promise<ContactMessage | null> {
    const row = await queryOne('UPDATE contact_messages SET is_read = $2 WHERE id = $1 RETURNING *', [id, isRead]);
    return row ? toMessage(row) : null;
  },

  remove: (id: string) => removeRow('contact_messages', id),
};

// ── Newsletter ──────────────────────────────────────────────────────────────
export const subscribers = {
  async list(): Promise<Subscriber[]> {
    const rows = await query('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC');
    return rows.map((r) => ({ id: r.id, email: r.email, createdAt: iso(r.created_at)! }));
  },

  async add(email: string): Promise<void> {
    await query(
      `INSERT INTO newsletter_subscribers (email) VALUES ($1)
       ON CONFLICT ((lower(email))) DO NOTHING`,
      [email],
    );
  },

  remove: (id: string) => removeRow('newsletter_subscribers', id),
};

// ── Statistiques ────────────────────────────────────────────────────────────
export const stats = {
  async overview(): Promise<StatsOverview> {
    const r = (await queryOne(`
      SELECT
        (SELECT COALESCE(SUM(listeners), 0)::int FROM stations WHERE is_live)         AS total_listeners,
        (SELECT COUNT(*)::int FROM stations WHERE is_live)                            AS live_stations,
        (SELECT COUNT(*)::int FROM shows WHERE is_active)                             AS active_shows,
        (SELECT COUNT(*)::int FROM shows)                                             AS total_shows,
        (SELECT COUNT(*)::int FROM news WHERE status = 'published')                   AS published_news,
        (SELECT COUNT(*)::int FROM news WHERE status = 'draft')                       AS draft_news,
        (SELECT COALESCE(SUM(views), 0)::int FROM news)                               AS total_views,
        (SELECT COUNT(*)::int FROM contact_messages WHERE NOT is_read)                AS unread_messages,
        (SELECT COUNT(*)::int FROM newsletter_subscribers)                            AS subscribers
    `))!;
    return {
      totalListeners: r.total_listeners,
      liveStations: r.live_stations,
      activeShows: r.active_shows,
      totalShows: r.total_shows,
      publishedNews: r.published_news,
      draftNews: r.draft_news,
      totalViews: r.total_views,
      unreadMessages: r.unread_messages,
      subscribers: r.subscribers,
    };
  },

  /** Moyenne horaire sur les `hours` dernières heures (toutes stations cumulées). */
  async listenerHistory(hours: number): Promise<ListenerPoint[]> {
    const rows = await query(
      `SELECT hour, SUM(avg)::int AS listeners FROM (
         SELECT date_trunc('hour', recorded_at) AS hour, station_id, AVG(listeners) AS avg
         FROM listener_stats
         WHERE recorded_at > now() - make_interval(hours => $1)
         GROUP BY 1, 2
       ) t GROUP BY hour ORDER BY hour`,
      [hours],
    );
    return rows.map((r) => ({ hour: iso(r.hour)!, listeners: r.listeners }));
  },

  /** Enregistre l'audience actuelle des stations en direct (appelé périodiquement). */
  async snapshot(): Promise<void> {
    await query(
      `INSERT INTO listener_stats (station_id, listeners)
       SELECT id, listeners FROM stations WHERE is_live`,
    );
    await query("DELETE FROM listener_stats WHERE recorded_at < now() - interval '180 days'");
  },
};

// ── Comptes administrateurs ─────────────────────────────────────────────────
const toUser = (r: Row): AdminUser => ({
  id: r.id,
  username: r.username,
  displayName: r.display_name,
  role: r.role,
  isActive: r.is_active,
  lastLoginAt: iso(r.last_login_at),
  createdAt: iso(r.created_at)!,
});

/** Hash factice : évite de révéler par le temps de réponse qu'un identifiant n'existe pas. */
const DUMMY_HASH = bcrypt.hashSync('timing-attack-guard', BCRYPT_ROUNDS);

async function assertAnotherActiveAdmin(excludeId: string) {
  const other = await queryOne(
    "SELECT id FROM admin_users WHERE role = 'admin' AND is_active AND id <> $1 LIMIT 1",
    [excludeId],
  );
  if (!other) throw new HttpError(400, 'Impossible : il doit rester au moins un administrateur actif');
}

export const users = {
  async count(): Promise<number> {
    return (await queryOne<{ n: number }>('SELECT COUNT(*)::int AS n FROM admin_users'))!.n;
  },

  async list(): Promise<AdminUser[]> {
    return (await query('SELECT * FROM admin_users ORDER BY created_at')).map(toUser);
  },

  /** Vérifie les identifiants. Renvoie l'utilisateur et sa version de jeton. */
  async verify(username: string, password: string): Promise<{ user: AdminUser; tokenVersion: number } | null> {
    const row = await queryOne('SELECT * FROM admin_users WHERE lower(username) = lower($1)', [username]);
    const ok = await bcrypt.compare(password, row?.password_hash ?? DUMMY_HASH);
    if (!row || !ok || !row.is_active) return null;
    await query('UPDATE admin_users SET last_login_at = now() WHERE id = $1', [row.id]);
    return { user: toUser(row), tokenVersion: row.token_version };
  },

  /** Charge un utilisateur actif dont la session (version de jeton) est encore valide. */
  async getSession(id: string, tokenVersion: number): Promise<AdminUser | null> {
    const row = await queryOne(
      'SELECT * FROM admin_users WHERE id = $1 AND is_active AND token_version = $2',
      [id, tokenVersion],
    );
    return row ? toUser(row) : null;
  },

  async create(d: Partial<AdminUserInput>): Promise<AdminUser> {
    if (!d.password) throw new HttpError(400, 'Mot de passe obligatoire (10 caractères minimum)');
    const hash = await bcrypt.hash(d.password, BCRYPT_ROUNDS);
    const exists = await queryOne('SELECT id FROM admin_users WHERE lower(username) = lower($1)', [d.username]);
    if (exists) throw new HttpError(409, 'Cet identifiant est déjà utilisé');
    const row = await queryOne(
      `INSERT INTO admin_users (username, password_hash, display_name, role, is_active)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.username, hash, d.displayName, d.role ?? 'editor', d.isActive ?? true],
    );
    return toUser(row!);
  },

  async update(id: string, d: Partial<AdminUserInput>): Promise<AdminUser | null> {
    const current = await queryOne('SELECT * FROM admin_users WHERE id = $1', [id]);
    if (!current) return null;

    const losesAdmin =
      current.role === 'admin' && current.is_active &&
      ((d.role !== undefined && d.role !== 'admin') || d.isActive === false);
    if (losesAdmin) await assertAnotherActiveAdmin(id);

    if (d.username && d.username.toLowerCase() !== current.username.toLowerCase()) {
      const exists = await queryOne('SELECT id FROM admin_users WHERE lower(username) = lower($1)', [d.username]);
      if (exists) throw new HttpError(409, 'Cet identifiant est déjà utilisé');
    }

    const sets: string[] = [];
    const values: unknown[] = [id];
    const push = (col: string, v: unknown) => { values.push(v); sets.push(`${col} = $${values.length}`); };
    if (d.username !== undefined) push('username', d.username);
    if (d.displayName !== undefined) push('display_name', d.displayName);
    if (d.role !== undefined) push('role', d.role);
    if (d.isActive !== undefined) push('is_active', d.isActive);
    if (d.password) push('password_hash', await bcrypt.hash(d.password, BCRYPT_ROUNDS));
    // Mot de passe, rôle ou statut modifié → ses sessions ouvertes sont révoquées
    if (d.password || d.role !== undefined || d.isActive === false) sets.push('token_version = token_version + 1');
    if (sets.length === 0) return toUser(current);

    const row = await queryOne(`UPDATE admin_users SET ${sets.join(', ')} WHERE id = $1 RETURNING *`, values);
    return row ? toUser(row) : null;
  },

  async remove(id: string): Promise<boolean> {
    const current = await queryOne('SELECT role, is_active FROM admin_users WHERE id = $1', [id]);
    if (!current) return false;
    if (current.role === 'admin' && current.is_active) await assertAnotherActiveAdmin(id);
    return removeRow('admin_users', id);
  },

  /** Changement de son propre mot de passe : vérifie l'ancien, révoque les autres sessions. */
  async changeOwnPassword(id: string, currentPassword: string, newPassword: string): Promise<number> {
    const row = await queryOne('SELECT password_hash FROM admin_users WHERE id = $1', [id]);
    if (!row || !(await bcrypt.compare(currentPassword, row.password_hash))) {
      throw new HttpError(400, 'Mot de passe actuel incorrect');
    }
    const hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    const updated = await queryOne<{ token_version: number }>(
      'UPDATE admin_users SET password_hash = $2, token_version = token_version + 1 WHERE id = $1 RETURNING token_version',
      [id, hash],
    );
    return updated!.token_version;
  },

  /** Création ou réinitialisation en ligne de commande. */
  async upsertAdmin(username: string, password: string, role: UserRole = 'admin'): Promise<'created' | 'updated'> {
    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const existing = await queryOne('SELECT id FROM admin_users WHERE lower(username) = lower($1)', [username]);
    if (existing) {
      await query(
        `UPDATE admin_users SET password_hash = $2, is_active = true, token_version = token_version + 1
         WHERE id = $1`,
        [existing.id, hash],
      );
      return 'updated';
    }
    await query(
      `INSERT INTO admin_users (username, password_hash, display_name, role) VALUES ($1,$2,$3,$4)`,
      [username, hash, 'Administrateur', role],
    );
    return 'created';
  },
};
