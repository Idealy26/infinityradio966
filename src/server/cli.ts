/**
 * Outils en ligne de commande :
 *
 *   npm run db:migrate                       applique les migrations
 *   npm run db:seed                          contenu de démonstration (base vide uniquement)
 *   npm run admin:create -- <identifiant>    crée un administrateur (mot de passe demandé)
 *   npm run admin:password -- <identifiant>  réinitialise un mot de passe
 *
 * En production (après build) : node build/server/cli.js <commande> …
 */
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import './config.js';
import { migrate, pool, query } from './db.js';
import * as store from './storage.js';

async function askPassword(prompt: string): Promise<string> {
  if (process.env.NEW_PASSWORD) return process.env.NEW_PASSWORD;
  const rl = createInterface({ input: stdin, output: stdout, terminal: true });
  // Masque la saisie
  const write = (rl as unknown as { _writeToOutput: (s: string) => void });
  let muted = false;
  write._writeToOutput = (s: string) => {
    stdout.write(muted ? (s.includes('\n') ? '\n' : '') : s);
  };
  const pending = rl.question(prompt);
  muted = true;
  const answer = await pending;
  rl.close();
  return answer;
}

async function setPassword(username: string | undefined) {
  if (!username) throw new Error('Identifiant manquant. Exemple : npm run admin:create -- admin');
  const password = await askPassword(`Mot de passe pour « ${username} » (10 caractères min.) : `);
  if (password.length < 10) throw new Error('Mot de passe trop court (10 caractères minimum)');
  await migrate();
  const result = await store.users.upsertAdmin(username, password);
  console.log(result === 'created' ? `Compte « ${username} » créé (administrateur).` : `Mot de passe de « ${username} » mis à jour, sessions révoquées.`);
}

async function seed() {
  await migrate();
  const [{ n }] = await query<{ n: number }>(
    'SELECT (SELECT COUNT(*) FROM stations) + (SELECT COUNT(*) FROM shows) + (SELECT COUNT(*) FROM news) AS n',
  );
  if (n > 0 && !process.argv.includes('--force')) {
    console.log('La base contient déjà du contenu : rien n’a été importé (ajoutez --force pour importer quand même).');
    return;
  }

  await store.stations.create({
    name: 'Infinity Radio',
    genre: 'Pop & R&B',
    description: 'Émissions, actualités et musique non-stop depuis Tolagnaro.',
    frequency: '96.6 FM',
    streamUrl: 'https://stream.radioparadise.com/mp3-128',
    coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80',
    color: '#FF4D6D',
    listeners: 0,
    isLive: true,
    currentShow: null,
    sortOrder: 0,
  });

  const shows = [
    { title: 'Le Grand Matin', host: 'Aminata Diallo', description: 'Réveillez-vous avec les meilleures news et une bonne humeur garantie !', schedule: 'Lun–Ven · 6h–9h', imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=400&q=80', category: 'emission' as const, duration: '3h' },
    { title: 'Midi Infos', host: 'Jean-Paul Rakoto', description: "Le tour de l'actualité nationale et internationale.", schedule: 'Tous les jours · 12h–13h', imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&q=80', category: 'actualite' as const, duration: '1h' },
    { title: 'Afro Vibes', host: 'Djemba Sound', description: 'Les charts afrobeats, amapiano et dancehall du moment.', schedule: 'Sam–Dim · 15h–18h', imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=80', category: 'musique' as const, duration: '3h' },
  ];
  for (const s of shows) {
    const created = await store.shows.create({ ...s, isActive: true, avgListeners: 0 });
    const days = s.category === 'musique' ? [5, 6] : s.category === 'actualite' ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4];
    const [start, end] = s.category === 'musique' ? [15, 18] : s.category === 'actualite' ? [12, 13] : [6, 9];
    for (const day of days) {
      await store.schedule.create({ showId: created.id, title: s.title, host: s.host, day, startHour: start, endHour: end, color: '#6C63FF' });
    }
  }

  await store.news.create({
    title: 'Bienvenue sur le nouveau site de la radio',
    excerpt: 'Retrouvez nos émissions, nos actualités et le direct, partout et tout le temps.',
    content: 'Ce premier article a été créé automatiquement. Modifiez-le ou supprimez-le depuis la console d’administration.',
    category: 'Culture',
    imageUrl: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=600&q=80',
    readTime: 1,
    status: 'published',
  });

  await store.team.create({ name: 'Direction', role: 'Directeur général & animateur', emoji: '🎙️', color: '#FF4D6D' });
  console.log('Contenu de démonstration importé.');
}

async function main() {
  const [command, arg] = process.argv.slice(2);
  switch (command) {
    case 'migrate':
      await migrate();
      console.log('Migrations à jour.');
      break;
    case 'seed':
      await seed();
      break;
    case 'create-admin':
    case 'reset-password':
      await setPassword(arg);
      break;
    default:
      console.log('Commandes : migrate | seed [--force] | create-admin <identifiant> | reset-password <identifiant>');
      process.exitCode = 1;
  }
}

main()
  .catch((err) => {
    console.error('Erreur :', (err as Error).message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
