import type {
  AdminUser,
  AdminUserInput,
  ContactMessage,
  ListenerPoint,
  NewsInput,
  NewsItem,
  PublicSiteData,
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
} from '../types';

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Émis quand l'API répond 401 sur une route admin : la console revient au login. */
export const SESSION_EXPIRED_EVENT = 'radio:session-expired';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch('/api' + path, {
      credentials: 'same-origin',
      ...init,
      headers: {
        ...(typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(0, 'Serveur injoignable, vérifiez votre connexion');
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && path.startsWith('/admin')) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new ApiError(res.status, (data as { error?: string } | null)?.error ?? `Erreur ${res.status}`);
  }
  return data as T;
}

const get = <T>(p: string) => request<T>(p);
const post = <T>(p: string, body: unknown) => request<T>(p, { method: 'POST', body: JSON.stringify(body) });
const put = <T>(p: string, body: unknown) => request<T>(p, { method: 'PUT', body: JSON.stringify(body) });
const patch = <T>(p: string, body: unknown) => request<T>(p, { method: 'PATCH', body: JSON.stringify(body) });
const del = (p: string) => request<void>(p, { method: 'DELETE' });

function resource<T, I>(path: string) {
  return {
    list: () => get<T[]>(`/admin/${path}`),
    create: (d: Partial<I>) => post<T>(`/admin/${path}`, d),
    update: (id: string, d: Partial<I>) => put<T>(`/admin/${path}/${id}`, d),
    remove: (id: string) => del(`/admin/${path}/${id}`),
  };
}

/** Site public */
export const publicApi = {
  site: () => get<PublicSiteData>('/site'),
  article: (id: string) => get<NewsItem>(`/news/${id}`),
  contact: (d: { name: string; email: string; message: string; website?: string }) => post<void>('/contact', d),
  subscribe: (email: string, website?: string) => post<void>('/newsletter', { email, website }),
};

/** Console d'administration */
export const api = {
  auth: {
    login: (username: string, password: string) => post<AdminUser>('/auth/login', { username, password }),
    logout: () => post<void>('/auth/logout', {}),
    me: () => get<AdminUser>('/auth/me'),
    updateProfile: (displayName: string) => put<AdminUser>('/auth/profile', { displayName }),
    changePassword: (currentPassword: string, newPassword: string) =>
      put<void>('/auth/password', { currentPassword, newPassword }),
  },
  stations: resource<Station, StationInput>('stations'),
  shows: resource<Show, ShowInput>('shows'),
  news: resource<NewsItem, NewsInput>('news'),
  schedule: resource<ScheduleSlot, ScheduleSlotInput>('schedule'),
  team: resource<TeamMember, TeamMemberInput>('team'),
  users: resource<AdminUser, AdminUserInput>('users'),
  settings: {
    get: () => get<Settings>('/admin/settings'),
    update: (d: Partial<Settings>) => put<Settings>('/admin/settings', d),
  },
  messages: {
    list: () => get<ContactMessage[]>('/admin/messages'),
    setRead: (id: string, isRead: boolean) => patch<ContactMessage>(`/admin/messages/${id}`, { isRead }),
    remove: (id: string) => del(`/admin/messages/${id}`),
  },
  subscribers: {
    list: () => get<Subscriber[]>('/admin/subscribers'),
    remove: (id: string) => del(`/admin/subscribers/${id}`),
    csvUrl: '/api/admin/subscribers.csv',
  },
  stats: {
    overview: () => get<StatsOverview>('/admin/stats/overview'),
    listeners: (hours = 24) => get<ListenerPoint[]>(`/admin/stats/listeners?hours=${hours}`),
  },
  upload: (file: File) =>
    request<{ url: string }>('/admin/uploads', {
      method: 'POST',
      body: file,
      headers: { 'Content-Type': file.type },
    }),
};

export const errorMessage = (err: unknown, fallback = 'Une erreur est survenue') =>
  err instanceof ApiError ? err.message : fallback;
