import { NEWS_CATEGORIES, NEWS_STATUSES, SHOW_CATEGORIES, USER_ROLES } from '../types.js';
import type { Schema } from './validation.js';

export const stationSchema: Schema = {
  name: { type: 'string', label: 'Nom', required: true, max: 120 },
  genre: { type: 'string', label: 'Genre', max: 120 },
  description: { type: 'string', label: 'Description', max: 1000, multiline: true },
  frequency: { type: 'string', label: 'Fréquence', max: 40 },
  streamUrl: { type: 'url', label: 'URL du flux' },
  coverImage: { type: 'url', label: 'Image de couverture' },
  color: { type: 'color', label: 'Couleur' },
  listeners: { type: 'int', label: 'Auditeurs', min: 0, max: 10_000_000 },
  isLive: { type: 'bool', label: 'En direct' },
  currentShow: { type: 'nullableString', label: 'Émission en cours', max: 160 },
  sortOrder: { type: 'int', label: 'Ordre', min: 0, max: 10_000 },
};

export const showSchema: Schema = {
  title: { type: 'string', label: 'Titre', required: true, max: 160 },
  host: { type: 'string', label: 'Animateur', max: 160 },
  description: { type: 'string', label: 'Description', max: 2000, multiline: true },
  schedule: { type: 'string', label: 'Horaire', max: 120 },
  imageUrl: { type: 'url', label: 'Image' },
  category: { type: 'enum', label: 'Catégorie', values: SHOW_CATEGORIES },
  duration: { type: 'string', label: 'Durée', max: 40 },
  isActive: { type: 'bool', label: 'Active' },
  avgListeners: { type: 'int', label: 'Auditeurs moyens', min: 0, max: 10_000_000 },
};

export const newsSchema: Schema = {
  title: { type: 'string', label: 'Titre', required: true, max: 250 },
  excerpt: { type: 'string', label: 'Résumé', max: 600, multiline: true },
  content: { type: 'string', label: 'Contenu', max: 50_000, multiline: true },
  category: { type: 'enum', label: 'Catégorie', values: NEWS_CATEGORIES },
  imageUrl: { type: 'url', label: 'Image' },
  readTime: { type: 'int', label: 'Temps de lecture', min: 1, max: 120 },
  status: { type: 'enum', label: 'Statut', values: NEWS_STATUSES },
  publishedAt: { type: 'date', label: 'Date de publication' },
};

export const slotSchema: Schema = {
  showId: { type: 'uuid', label: 'Émission', nullable: true },
  title: { type: 'string', label: 'Titre', required: true, max: 160 },
  host: { type: 'string', label: 'Animateur', max: 160 },
  day: { type: 'int', label: 'Jour', required: true, min: 0, max: 6 },
  startHour: { type: 'int', label: 'Heure de début', required: true, min: 0, max: 23 },
  endHour: { type: 'int', label: 'Heure de fin', required: true, min: 1, max: 24 },
  color: { type: 'color', label: 'Couleur' },
};

export const teamSchema: Schema = {
  name: { type: 'string', label: 'Nom', required: true, max: 120 },
  role: { type: 'string', label: 'Rôle', max: 160 },
  emoji: { type: 'string', label: 'Emoji', max: 16 },
  color: { type: 'color', label: 'Couleur' },
  sortOrder: { type: 'int', label: 'Ordre', min: 0, max: 10_000 },
};

export const settingsSchema: Schema = {
  radioName: { type: 'string', label: 'Nom de la radio', required: true, max: 80 },
  tagline: { type: 'string', label: 'Slogan', max: 160 },
  aboutText: { type: 'string', label: 'Présentation', max: 3000, multiline: true },
  email: { type: 'email', label: 'Email' },
  phone: { type: 'string', label: 'Téléphone', max: 40 },
  address: { type: 'string', label: 'Adresse', max: 200 },
  foundedYear: { type: 'string', label: 'Année de création', max: 4 },
  facebookUrl: { type: 'url', label: 'Facebook' },
  instagramUrl: { type: 'url', label: 'Instagram' },
  youtubeUrl: { type: 'url', label: 'YouTube' },
  enableNewsletter: { type: 'bool', label: 'Newsletter' },
  enableContactForm: { type: 'bool', label: 'Formulaire de contact' },
  enableStats: { type: 'bool', label: 'Statistiques' },
};

export const userSchema: Schema = {
  username: { type: 'string', label: 'Identifiant', required: true, min: 3, max: 40 },
  displayName: { type: 'string', label: 'Nom affiché', required: true, max: 80 },
  role: { type: 'enum', label: 'Rôle', values: USER_ROLES, required: true },
  password: { type: 'string', label: 'Mot de passe', min: 10, max: 200 },
  isActive: { type: 'bool', label: 'Compte actif' },
};

export const contactSchema: Schema = {
  name: { type: 'string', label: 'Nom', required: true, max: 120 },
  email: { type: 'email', label: 'Email', required: true },
  message: { type: 'string', label: 'Message', required: true, min: 10, max: 5000, multiline: true },
};

export const newsletterSchema: Schema = {
  email: { type: 'email', label: 'Email', required: true },
};
