// ─────────────────────────────────────────────────────────────────────────────
// Types partagés : site public, console d'admin et serveur Express.
// Les `id` sont des UUID (string) générés par PostgreSQL.
// ─────────────────────────────────────────────────────────────────────────────

export type ShowCategory = 'emission' | 'musique' | 'actualite';
export type NewsCategory = 'Monde' | 'Économie' | 'Culture' | 'Tech' | 'Sport' | 'Santé';
export type NewsStatus = 'published' | 'draft';

export interface Station {
  id: string;
  name: string;
  genre: string;
  description: string;
  frequency: string;
  streamUrl: string;
  coverImage: string;
  color: string;
  listeners: number;
  isLive: boolean;
  currentShow: string | null;
  uptime: string;
  sortOrder: number;
}

export interface Show {
  id: string;
  title: string;
  host: string;
  description: string;
  /** Libellé lisible, ex. « Lun–Ven · 6h–9h » */
  schedule: string;
  imageUrl: string;
  category: ShowCategory;
  duration: string;
  isActive: boolean;
  avgListeners: number;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: NewsCategory;
  imageUrl: string;
  readTime: number;
  status: NewsStatus;
  views: number;
  /** ISO 8601 complet */
  publishedAt: string;
}

/** Créneau de la grille horaire. day : 0 = lundi … 6 = dimanche */
export interface ScheduleSlot {
  id: string;
  showId: string | null;
  title: string;
  host: string;
  day: number;
  startHour: number;
  endHour: number;
  color: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  emoji: string;
  color: string;
  sortOrder: number;
}

export interface Settings {
  radioName: string;
  tagline: string;
  frequency: string;
  email: string;
  phone: string;
  address: string;
  foundedYear: string;
  streamUrl: string;
  maxListeners: number;
  bitrateMP3: number;
  bitrateAAC: number;
  enableLive: boolean;
  enableAutoDJ: boolean;
  enableStats: boolean;
  enableNewsletter: boolean;
}

export interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  role: 'admin' | 'editor';
}

export interface StatsOverview {
  totalListeners: number;
  liveStations: number;
  totalStations: number;
  activeShows: number;
  totalShows: number;
  publishedNews: number;
  draftNews: number;
}

// ── État du lecteur audio (front uniquement) ────────────────────────────────
export interface PlayerState {
  currentStation: Station | null;
  isPlaying: boolean;
  isLoading: boolean;
  /** 0 → 100 */
  volume: number;
  isMuted: boolean;
}

// ── Payloads d'écriture (admin) ─────────────────────────────────────────────
export type StationInput = Omit<Station, 'id'>;
export type ShowInput = Omit<Show, 'id'>;
export type NewsInput = Omit<NewsItem, 'id' | 'views'>;
export type ScheduleSlotInput = Omit<ScheduleSlot, 'id'>;
export type TeamMemberInput = Omit<TeamMember, 'id'>;