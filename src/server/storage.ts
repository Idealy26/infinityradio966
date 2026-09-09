import bcrypt from 'bcryptjs';
import { query, queryOne } from './db.js';
import type {
  AdminUser,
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
  TeamMember,
  TeamMemberInput,
} from '../types.js';

// ── Mappers ─────────────────────────────────────────────────────────────────
const toStation = (r: any): Station => ({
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
  uptime: r.uptime,
  sortOrder: r.sort_order,
});

const toShow = (r: any): Show => ({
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

const toNews = (r: any): NewsItem => ({
  id: r.id,
  title: r.title,
  excerpt: r.excerpt,
  content: r.content,
  category: r.category,
  imageUrl: r.image_url,
  readTime: r.read_time,
  status: r.status,
  views: r.views,
  publishedAt: new Date(r.published_at).toISOString(),
});

const toSlot = (r: any): ScheduleSlot => ({
  id: r.id,
  showId: r.show_id,
  title: r.title,
  host: r.host,
  day: r.day,
  startHour: r.start_hour,
  endHour: r.end_hour,
  color: r.color,
});

const toTeam = (r: any): TeamMember => ({
  id: r.id,
  name: r.name,
  role: r.role,
  emoji: r.emoji,
  color: r.color,
  sortOrder: r.sort_order,
});

// ── Stations ────────────────────────────────────────────────────────────────
export const stations = {
  async list(): Promise<Station[]> {
    const rows = await query('SELECT * FROM stations ORDER BY sort_order, created_at');
    return rows.map(toStation);
  },

  async get(id: string): Promise<Station | null> {
    const row = await queryOne('SELECT * FROM stations WHERE id = $1', [id]);
    return row ? toStation(row) : null;
  },

  async create(d: StationInput): Promise<Station> {
    const row = await queryOne(
      `INSERT INTO stations
         (name, genre, description, frequency, stream_url, cover_image, color,
          listeners, is_live, current_show, uptime, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING *`,
      [d.name, d.genre, d.description, d.frequency, d.streamUrl, d.coverImage, d.color,
       d.listeners ?? 0, d.isLive ?? true, d.currentShow, d.uptime ?? '100%', d.sortOrder ?? 0],
    );
    return toStation(row);
  },

  async update(id: string, d: Partial<StationInput>): Promise<Station | null> {
    const row = await queryOne(
      `UPDATE stations SET
         name = COALESCE($2, name),
         genre = COALESCE($3, genre),
         description = COALESCE($4, description),
         frequency = COALESCE($5, frequency),
         stream_url = COALESCE($6, stream_url),
         cover_image = COALESCE($7, cover_image),
         color = COALESCE($8, color),
         listeners = COALESCE($9, listeners),
         is_live = COALESCE($10, is_live),
         current_show = COALESCE($11, current_show),
         uptime = COALESCE($12, uptime),
         sort_order = COALESCE($13, sort_order),
         updated_at = now()
       WHERE id = $1 RETURNING *`,
      [id, d.name, d.genre, d.description, d.frequency, d.streamUrl, d.coverImage, d.color,
       d.listeners, d.isLive, d.currentShow, d.uptime, d.sortOrder],
    );
    return row ? toStation(row) : null;
  },

  async remove(id: string): Promise<boolean> {
    const rows = await query('DELETE FROM stations WHERE id = $1 RETURNING id', [id]);
    return rows.length > 0;
  },
};

// ── Émissions ───────────────────────────────────────────────────────────────
export const shows = {
  async list(onlyActive = false): Promise<Show[]> {
    const rows = await query(
      `SELECT * FROM shows ${onlyActive ? 'WHERE is_active = true' : ''} ORDER BY created_at`,
    );
    return rows.map(toShow);
  },

  async create(d: ShowInput): Promise<Show> {
    const row = await queryOne(
      `INSERT INTO shows
         (title, host, description, schedule, image_url, category, duration, is_active, avg_listeners)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [d.title, d.host, d.description, d.schedule, d.imageUrl, d.category,
       d.duration, d.isActive ?? true, d.avgListeners ?? 0],
    );
    return toShow(row);
  },

  async update(id: string, d: Partial<ShowInput>): Promise<Show | null> {
    const row = await queryOne(
      `UPDATE shows SET
         title = COALESCE($2, title),
         host = COALESCE($3, host),
         description = COALESCE($4, description),
         schedule = COALESCE($5, schedule),
         image_url = COALESCE($6, image_url),
         category = COALESCE($7, category),
         duration = COALESCE($8, duration),
         is_active = COALESCE($9, is_active),
         avg_listeners = COALESCE($10, avg_listeners),
         updated_at = now()
       WHERE id = $1 RETURNING *`,
      [id, d.title, d.host, d.description, d.schedule, d.imageUrl,
       d.category, d.duration, d.isActive, d.avgListeners],
    );
    return row ? toShow(row) : null;
  },

  async remove(id: string): Promise<boolean> {
    const rows = await query('DELETE FROM shows WHERE id = $1 RETURNING id', [id]);
    return rows.length > 0;
  },
};

// ── Actualités ──────────────────────────────────────────────────────────────
export const news = {
  async list(onlyPublished = false): Promise<NewsItem[]> {
    const rows = await query(
      `SELECT * FROM news ${onlyPublished ? "WHERE status = 'published'" : ''}
       ORDER BY published_at DESC`,
    );
    return rows.map(toNews);
  },

  async get(id: string): Promise<NewsItem | null> {
    const row = await queryOne('SELECT * FROM news WHERE id = $1', [id]);
    return row ? toNews(row) : null;
  },

  async incrementViews(id: string): Promise<void> {
    await query('UPDATE news SET views = views + 1 WHERE id = $1', [id]);
  },

  async create(d: NewsInput): Promise<NewsItem> {
    const row = await queryOne(
      `INSERT INTO news
         (title, excerpt, content, category, image_url, read_time, status, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [d.title, d.excerpt, d.content, d.category, d.imageUrl,
       d.readTime ?? 3, d.status ?? 'draft', d.publishedAt ?? new Date().toISOString()],
    );
    return toNews(row);
  },

  async update(id: string, d: Partial<NewsInput>): Promise<NewsItem | null> {
    const row = await queryOne(
      `UPDATE news SET
         title = COALESCE($2, title),
         excerpt = COALESCE($3, excerpt),
         content = COALESCE($4, content),
         category = COALESCE($5, category),
         image_url = COALESCE($6, image_url),
         read_time = COALESCE($7, read_time),
         status = COALESCE($8, status),
         published_at = COALESCE($9, published_at),
         updated_at = now()
       WHERE id = $1 RETURNING *`,
      [id, d.title, d.excerpt, d.content, d.category, d.imageUrl,
       d.readTime, d.status, d.publishedAt],
    );
    return row ? toNews(row) : null;
  },

  async remove(id: string): Promise<boolean> {
    const rows = await query('DELETE FROM news WHERE id = $1 RETURNING id', [id]);
    return rows.length > 0;
  },
};

// ── Grille horaire ──────────────────────────────────────────────────────────
export const schedule = {
  async list(): Promise<ScheduleSlot[]> {
    const rows = await query('SELECT * FROM schedule_slots ORDER BY day, start_hour');
    return rows.map(toSlot);
  },

  async create(d: ScheduleSlotInput): Promise<ScheduleSlot> {
    const row = await queryOne(
      `INSERT INTO schedule_slots (show_id, title, host, day, start_hour, end_hour, color)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [d.showId, d.title, d.host, d.day, d.startHour, d.endHour, d.color],
    );
    return toSlot(row);
  },

  async update(id: string, d: Partial<ScheduleSlotInput>): Promise<ScheduleSlot | null> {
    const row = await queryOne(
      `UPDATE schedule_slots SET
         show_id = COALESCE($2, show_id),
         title = COALESCE($3, title),
         host = COALESCE($4, host),
         day = COALESCE($5, day),
         start_hour = COALESCE($6, start_hour),
         end_hour = COALESCE($7, end_hour),
         color = COALESCE($8, color)
       WHERE id = $1 RETURNING *`,
      [id, d.showId, d.title, d.host, d.day, d.startHour, d.endHour, d.color],
    );
    return row ? toSlot(row) : null;
  },

  async remove(id: string): Promise<boolean> {
    const rows = await query('DELETE FROM schedule_slots WHERE id = $1 RETURNING id', [id]);
    return rows.length > 0;
  },
};

// ── Équipe ──────────────────────────────────────────────────────────────────
export const team = {
  async list(): Promise<TeamMember[]> {
    const rows = await query('SELECT * FROM team_members ORDER BY sort_order, name');
    return rows.map(toTeam);
  },

  async create(d: TeamMemberInput): Promise<TeamMember> {
    const row = await queryOne(
      `INSERT INTO team_members (name, role, emoji, color, sort_order)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.name, d.role, d.emoji, d.color, d.sortOrder ?? 0],
    );
    return toTeam(row);
  },

  async update(id: string, d: Partial<TeamMemberInput>): Promise<TeamMember | null> {
    const row = await queryOne(
      `UPDATE team_members SET
         name = COALESCE($2, name),
         role = COALESCE($3, role),
         emoji = COALESCE($4, emoji),
         color = COALESCE($5, color),
         sort_order = COALESCE($6, sort_order)
       WHERE id = $1 RETURNING *`,
      [id, d.name, d.role, d.emoji, d.color, d.sortOrder],
    );
    return row ? toTeam(row) : null;
  },

  async remove(id: string): Promise<boolean> {
    const rows = await query('DELETE FROM team_members WHERE id = $1 RETURNING id', [id]);
    return rows.length > 0;
  },
};

// ── Paramètres ──────────────────────────────────────────────────────────────
export const settings = {
  async getAll(): Promise<Partial<Settings>> {
    const rows = await query<{ key: string; value: unknown }>('SELECT key, value FROM settings');
    return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Settings>;
  },

  async setMany(patch: Partial<Settings>): Promise<Partial<Settings>> {
    for (const [key, value] of Object.entries(patch)) {
      await query(
        `INSERT INTO settings (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [key, JSON.stringify(value)],
      );
    }
    return settings.getAll();
  },
};

// ── Statistiques ────────────────────────────────────────────────────────────
export const stats = {
  async overview(): Promise<StatsOverview> {
    const row = await queryOne(`
      SELECT
        (SELECT COALESCE(SUM(listeners), 0)::int FROM stations)                        AS total_listeners,
        (SELECT COUNT(*)::int FROM stations WHERE is_live)                             AS live_stations,
        (SELECT COUNT(*)::int FROM stations)                                           AS total_stations,
        (SELECT COUNT(*)::int FROM shows WHERE is_active)                              AS active_shows,
        (SELECT COUNT(*)::int FROM shows)                                              AS total_shows,
        (SELECT COUNT(*)::int FROM news WHERE status = 'published')                    AS published_news,
        (SELECT COUNT(*)::int FROM news WHERE status = 'draft')                        AS draft_news
    `);
    return {
      totalListeners: row.total_listeners,
      liveStations: row.live_stations,
      totalStations: row.total_stations,
      activeShows: row.active_shows,
      totalShows: row.total_shows,
      publishedNews: row.published_news,
      draftNews: row.draft_news,
    };
  },

  /** Points horaires des dernières `hours` heures, pour les graphiques. */
  async listenerHistory(hours = 12): Promise<{ hour: string; listeners: number }[]> {
    const rows = await query(
      `SELECT date_trunc('hour', recorded_at) AS hour,
              AVG(listeners)::int             AS listeners
       FROM listener_stats
       WHERE recorded_at > now() - ($1 || ' hours')::interval
       GROUP BY 1 ORDER BY 1`,
      [hours],
    );
    return rows.map((r) => ({ hour: new Date(r.hour).toISOString(), listeners: r.listeners }));
  },

  async record(stationId: string, listeners: number): Promise<void> {
    await query('INSERT INTO listener_stats (station_id, listeners) VALUES ($1, $2)', [stationId, listeners]);
  },
};

// ── Authentification ────────────────────────────────────────────────────────
export const users = {
  async verify(username: string, password: string): Promise<AdminUser | null> {
    const row = await queryOne('SELECT * FROM admin_users WHERE username = $1', [username]);
    if (!row) return null;
    const ok = await bcrypt.compare(password, row.password_hash);
    if (!ok) return null;
    return { id: row.id, username: row.username, displayName: row.display_name, role: row.role };
  },

  async get(id: string): Promise<AdminUser | null> {
    const row = await queryOne('SELECT * FROM admin_users WHERE id = $1', [id]);
    return row ? { id: row.id, username: row.username, displayName: row.display_name, role: row.role } : null;
  },

  async changePassword(id: string, password: string): Promise<void> {
    const hash = await bcrypt.hash(password, 10);
    await query('UPDATE admin_users SET password_hash = $2 WHERE id = $1', [id, hash]);
  },
};