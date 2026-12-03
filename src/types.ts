// ─────────────────────────────────────────────────────────────────────────────
// Types partagés : site public, console d'admin et serveur Express.
// Les `id` sont des UUID (string) générés par PostgreSQL.
// ─────────────────────────────────────────────────────────────────────────────

export const SHOW_CATEGORIES = ['emission', 'musique', 'actualite'] as const;
export const NEWS_CATEGORIES = ['Monde', 'Économie', 'Culture', 'Tech', 'Sport', 'Santé'] as const;
export const NEWS_STATUSES = ['published', 'draft'] as const;
export const USER_ROLES = ['admin', 'editor'] as const;

export type ShowCategory = (typeof SHOW_CATEGORIES)[number];
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
export type NewsStatus = (typeof NEWS_STATUSES)[number];
export type UserRole = (typeof USER_ROLES)[number];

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
  /** ISO 8601 */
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
  aboutText: string;
  email: string;
  phone: string;
  address: string;
  foundedYear: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  enableNewsletter: boolean;
  enableContactForm: boolean;
  enableStats: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  radioName: 'Infinity Radio',
  tagline: 'Émissions, Actualités & Musique',
  aboutText:
    "Infinity Radio est née d'une conviction simple : la radio a encore de l'avenir. À travers nos émissions, notre musique et nos actualités, nous tissons chaque jour un lien unique avec nos auditeurs.",
  email: '',
  phone: '',
  address: '',
  foundedYear: '',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  enableNewsletter: true,
  enableContactForm: true,
  enableStats: true,
};

export interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface StatsOverview {
  totalListeners: number;
  liveStations: number;
  activeShows: number;
  totalShows: number;
  publishedNews: number;
  draftNews: number;
  totalViews: number;
  unreadMessages: number;
  subscribers: number;
}

export interface ListenerPoint {
  hour: string;
  listeners: number;
}

/** Tout ce dont le site public a besoin, en une requête. */
export interface PublicSiteData {
  settings: Settings;
  stations: Station[];
  shows: Show[];
  news: NewsItem[];
  schedule: ScheduleSlot[];
  team: TeamMember[];
}

// ── Payloads d'écriture (admin) ─────────────────────────────────────────────
export type StationInput = Omit<Station, 'id'>;
export type ShowInput = Omit<Show, 'id'>;
export type NewsInput = Omit<NewsItem, 'id' | 'views'>;
export type ScheduleSlotInput = Omit<ScheduleSlot, 'id'>;
export type TeamMemberInput = Omit<TeamMember, 'id'>;
export interface AdminUserInput {
  username: string;
  displayName: string;
  role: UserRole;
  password: string;
  isActive: boolean;
}
