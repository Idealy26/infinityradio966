import type { NewsCategory, ScheduleSlot, ShowCategory } from '../types';

export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

/** Jour courant au format de la grille : 0 = lundi … 6 = dimanche */
export const todayIndex = (d = new Date()) => (d.getDay() + 6) % 7;

export const SHOW_CATEGORY: Record<ShowCategory, { label: string; color: string }> = {
  emission: { label: 'Émission', color: '#FF4D6D' },
  musique: { label: 'Musique', color: '#A29BFE' },
  actualite: { label: 'Actualités', color: '#45B7D1' },
};

export const NEWS_CATEGORY_COLORS: Record<NewsCategory, string> = {
  Monde: '#45B7D1',
  Économie: '#F7B731',
  Culture: '#A29BFE',
  Tech: '#00B894',
  Sport: '#FF6B6B',
  Santé: '#74B9FF',
};

export const formatHour = (h: number) => `${String(h % 24).padStart(2, '0')}:00`;

export const formatNumber = (n: number) => n.toLocaleString('fr-FR');

export const formatCompact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n));

export const formatDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });

/** Créneaux du jour triés, et celui en cours à l'heure actuelle. */
export function todaySchedule(slots: ScheduleSlot[], now = new Date()) {
  const day = todayIndex(now);
  const hour = now.getHours();
  const today = slots.filter((s) => s.day === day).sort((a, b) => a.startHour - b.startHour);
  const current = today.find((s) => s.startHour <= hour && hour < s.endHour) ?? null;
  return { today, current, hour };
}
