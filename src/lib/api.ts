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
} from '../types';

const BASE = '/api';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, {
    credentials: 'include',
    headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
    ...init,
  });

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, (data as any)?.error ?? `Erreur ${res.status}`);
  }
  return data as T;
}

const get = <T>(p: string) => request<T>(p);
const post = <T>(p: string, body: unknown) => request<T>(p, { method: 'POST', body: JSON.stringify(body) });
const put = <T>(p: string, body: unknown) => request<T>(p, { method: 'PUT', body: JSON.stringify(body) });
const del = (p: string) => request<void>(p, { method: 'DELETE' });

export const api = {
  auth: {
    login: (username: string, password: string) => post<AdminUser>('/auth/login', { username, password }),
    logout: () => post<{ ok: true }>('/auth/logout', {}),
    me: () => get<AdminUser>('/auth/me'),
  },

  stations: {
    list: () => get<Station[]>('/stations'),
    get: (id: string) => get<Station>(`/stations/${id}`),
    create: (d: Partial<StationInput>) => post<Station>('/stations', d),
    update: (id: string, d: Partial<StationInput>) => put<Station>(`/stations/${id}`, d),
    remove: (id: string) => del(`/stations/${id}`),
  },

  shows: {
    list: (onlyActive = false) => get<Show[]>(`/shows${onlyActive ? '?active=true' : ''}`),
    create: (d: Partial<ShowInput>) => post<Show>('/shows', d),
    update: (id: string, d: Partial<ShowInput>) => put<Show>(`/shows/${id}`, d),
    remove: (id: string) => del(`/shows/${id}`),
  },

  news: {
    list: (onlyPublished = false) => get<NewsItem[]>(`/news${onlyPublished ? '?published=true' : ''}`),
    get: (id: string) => get<NewsItem>(`/news/${id}`),
    create: (d: Partial<NewsInput>) => post<NewsItem>('/news', d),
    update: (id: string, d: Partial<NewsInput>) => put<NewsItem>(`/news/${id}`, d),
    remove: (id: string) => del(`/news/${id}`),
  },

  schedule: {
    list: () => get<ScheduleSlot[]>('/schedule'),
    create: (d: Partial<ScheduleSlotInput>) => post<ScheduleSlot>('/schedule', d),
    update: (id: string, d: Partial<ScheduleSlotInput>) => put<ScheduleSlot>(`/schedule/${id}`, d),
    remove: (id: string) => del(`/schedule/${id}`),
  },

  team: {
    list: () => get<TeamMember[]>('/team'),
    create: (d: Partial<TeamMemberInput>) => post<TeamMember>('/team', d),
    update: (id: string, d: Partial<TeamMemberInput>) => put<TeamMember>(`/team/${id}`, d),
    remove: (id: string) => del(`/team/${id}`),
  },

  settings: {
    get: () => get<Partial<Settings>>('/settings'),
    update: (d: Partial<Settings>) => put<Partial<Settings>>('/settings', d),
  },

  stats: {
    overview: () => get<StatsOverview>('/stats/overview'),
    listeners: (hours = 12) => get<{ hour: string; listeners: number }[]>(`/stats/listeners?hours=${hours}`),
  },
};