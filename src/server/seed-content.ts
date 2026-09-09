/**
 * Import unique du contenu statique (src/data/index.ts + AboutPage) vers PostgreSQL.
 *
 *   npx tsx src/server/seed-content.ts
 *
 * Sans effet si les tables contiennent déjà des données : le script n'écrase rien.
 * Passer --force pour vider et réimporter.
 */
import 'dotenv/config';
import { initDb, pool, query } from './db.js';
import * as store from './storage.js';

const FORCE = process.argv.includes('--force');

const SHOWS = [
  {
    title: 'Le Grand Matin',
    host: 'Aminata Diallo',
    description: 'Réveillez-vous avec les meilleures news et une bonne humeur garantie !',
    schedule: 'Lun–Ven · 6h–9h',
    imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=400&q=80',
    category: 'emission' as const,
    duration: '3h',
    isActive: true,
    avgListeners: 8200,
  },
  {
    title: 'Midi Infos',
    host: 'Jean-Paul Rakoto',
    description: "Le tour de l'actualité nationale et internationale en 30 minutes.",
    schedule: 'Tous les jours · 12h–12h30',
    imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&q=80',
    category: 'actualite' as const,
    duration: '30min',
    isActive: true,
    avgListeners: 14500,
  },
  {
    title: 'Afro Vibes',
    host: 'Djemba Sound',
    description: 'Les charts afrobeats, amapiano et dancehall du moment.',
    schedule: 'Sam–Dim · 15h–18h',
    imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=80',
    category: 'musique' as const,
    duration: '3h',
    isActive: true,
    avgListeners: 6300,
  },
  {
    title: 'Débat du Soir',
    host: 'Carine Mboup & invités',
    description: "Les grands débats de société, chaque soir avec des invités d'exception.",
    schedule: 'Lun–Jeu · 20h–22h',
    imageUrl: 'https://images.unsplash.com/photo-1529516548873-9ce57c8f155e?w=400&q=80',
    category: 'emission' as const,
    duration: '2h',
    isActive: true,
    avgListeners: 9100,
  },
  {
    title: 'Jazz & Chill',
    host: 'Miles Fontaine',
    description: 'Du jazz standards aux nouvelles compositions, une nuit de velours.',
    schedule: 'Ven–Sam · 23h–1h',
    imageUrl: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&q=80',
    category: 'musique' as const,
    duration: '2h',
    isActive: false,
    avgListeners: 3200,
  },
  {
    title: 'Sport & Passion',
    host: 'Koffi Agbévi',
    description: 'Analyses, résultats et interviews des stars du sport.',
    schedule: 'Lun–Ven · 18h–20h',
    imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&q=80',
    category: 'emission' as const,
    duration: '2h',
    isActive: true,
    avgListeners: 11400,
  },
];

const NEWS = [
  {
    title: 'Les grandes puissances se réunissent pour un accord historique sur le climat',
    excerpt: "Un sommet d'urgence rassemble les dirigeants mondiaux pour signer un nouvel accord sur les émissions de CO₂.",
    content: '',
    category: 'Monde' as const,
    imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=80',
    readTime: 4,
    status: 'published' as const,
    publishedAt: '2026-03-26T08:00:00Z',
  },
  {
    title: 'Économie : la croissance africaine dépasse les prévisions au premier trimestre',
    excerpt: 'Les économies subsahariennes enregistrent une progression record portée par le secteur technologique.',
    content: '',
    category: 'Économie' as const,
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=80',
    readTime: 3,
    status: 'published' as const,
    publishedAt: '2026-03-26T09:30:00Z',
  },
  {
    title: 'Culture : le festival de musique urbaine de Dakar attire 200 000 visiteurs',
    excerpt: 'Édition record pour ce rendez-vous incontournable de la scène musicale africaine et internationale.',
    content: '',
    category: 'Culture' as const,
    imageUrl: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=600&q=80',
    readTime: 2,
    status: 'published' as const,
    publishedAt: '2026-03-25T14:00:00Z',
  },
  {
    title: 'Technologie : intelligence artificielle, vers une réglementation mondiale ?',
    excerpt: 'Les Nations Unies lancent un groupe de travail pour encadrer le développement des IA génératives.',
    content: '',
    category: 'Tech' as const,
    imageUrl: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&q=80',
    readTime: 5,
    status: 'published' as const,
    publishedAt: '2026-03-25T11:00:00Z',
  },
  {
    title: "Sport : victoire historique de l'équipe nationale au championnat continental",
    excerpt: "Une finale mémorable qui suscite l'enthousiasme et la fierté à travers tout le pays.",
    content: '',
    category: 'Sport' as const,
    imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&q=80',
    readTime: 3,
    status: 'published' as const,
    publishedAt: '2026-03-24T20:00:00Z',
  },
  {
    title: 'Santé : nouvelle avancée dans le traitement du paludisme résistant',
    excerpt: 'Des chercheurs annoncent des résultats prometteurs pour un médicament de nouvelle génération.',
    content: '',
    category: 'Santé' as const,
    imageUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=600&q=80',
    readTime: 4,
    status: 'published' as const,
    publishedAt: '2026-03-24T07:00:00Z',
  },
];

const TEAM = [
  { name: 'Zoha le grand Manitou', role: 'Directeur général & animateur', emoji: '🎙️', color: '#FF4D6D', sortOrder: 0 },
  { name: 'Jean-Paul Rakoto', role: 'Responsable actualités', emoji: '📰', color: '#45B7D1', sortOrder: 1 },
  { name: 'Jean Pierre', role: 'Directeur des sports', emoji: '⚽', color: '#00B894', sortOrder: 2 },
  { name: 'Carine Mboup', role: 'Productrice & animatrice', emoji: '🎧', color: '#A29BFE', sortOrder: 3 },
  { name: 'Zeldris 77', role: 'Responsable informatique', emoji: '💻', color: '#6C63FF', sortOrder: 4 },
];

/** Grille : titre d'émission → jours (0 = lundi) et plage horaire. */
const SLOTS: { title: string; host: string; days: number[]; start: number; end: number; color: string }[] = [
  { title: 'Le Grand Matin', host: 'Aminata Diallo', days: [0, 1, 2, 3, 4], start: 6, end: 9, color: '#FF4D8D' },
  { title: 'Midi Infos', host: 'Jean-Paul Rakoto', days: [0, 1, 2, 3, 4, 5, 6], start: 12, end: 13, color: '#45B7D1' },
  { title: 'Sport & Passion', host: 'Koffi Agbévi', days: [0, 1, 2, 3, 4], start: 18, end: 20, color: '#FF4D8D' },
  { title: 'Débat du Soir', host: 'Carine Mboup', days: [0, 1, 2, 3], start: 20, end: 22, color: '#FF4D8D' },
  { title: 'Afro Vibes', host: 'Djemba Sound', days: [5, 6], start: 15, end: 18, color: '#6C63FF' },
  { title: 'Jazz & Chill', host: 'Miles Fontaine', days: [4, 5], start: 23, end: 24, color: '#6C63FF' },
];

async function main() {
  await initDb();

  if (FORCE) {
    console.log('[seed] --force : purge des contenus existants');
    await query('DELETE FROM schedule_slots');
    await query('DELETE FROM shows');
    await query('DELETE FROM news');
    await query('DELETE FROM team_members');
  }

  const existingShows = await store.shows.list();
  const showIdByTitle = new Map(existingShows.map(s => [s.title, s.id]));

  if (existingShows.length === 0) {
    for (const s of SHOWS) {
      const created = await store.shows.create(s);
      showIdByTitle.set(created.title, created.id);
    }
    console.log(`[seed] ${SHOWS.length} émissions importées`);
  } else {
    console.log('[seed] émissions déjà présentes — ignorées');
  }

  const existingNews = await store.news.list();
  if (existingNews.length === 0) {
    for (const n of NEWS) await store.news.create(n);
    console.log(`[seed] ${NEWS.length} articles importés`);
  } else {
    console.log('[seed] articles déjà présents — ignorés');
  }

  const existingTeam = await store.team.list();
  if (existingTeam.length === 0) {
    for (const m of TEAM) await store.team.create(m);
    console.log(`[seed] ${TEAM.length} membres d'équipe importés`);
  } else {
    console.log("[seed] équipe déjà présente — ignorée");
  }

  const existingSlots = await store.schedule.list();
  if (existingSlots.length === 0) {
    let count = 0;
    for (const s of SLOTS) {
      for (const day of s.days) {
        await store.schedule.create({
          showId: showIdByTitle.get(s.title) ?? null,
          title: s.title,
          host: s.host,
          day,
          startHour: s.start,
          endHour: s.end,
          color: s.color,
        });
        count++;
      }
    }
    console.log(`[seed] ${count} créneaux importés`);
  } else {
    console.log('[seed] grille déjà remplie — ignorée');
  }

  // Aligne la station principale sur l'identité réelle du site.
  const [station] = await store.stations.list();
  if (station) {
    await store.stations.update(station.id, {
      name: 'Infinity Radio',
      frequency: '96.6 FM',
      genre: 'Pop & R&B',
      description: 'Émissions, actualités et musique non-stop depuis Tolagnaro.',
      currentShow: 'Morning Vibes',
      listeners: 12450,
      isLive: true,
    });
    console.log('[seed] station principale mise à jour');
  }

  await pool.end();
  console.log('[seed] terminé');
}

main().catch(err => {
  console.error('[seed] échec :', err);
  process.exit(1);
});