import { config } from './config.js';
import * as store from './storage.js';

/**
 * Premier démarrage : crée le compte administrateur à partir du .env
 * s'il n'existe encore aucun compte.
 */
export async function ensureAdminAccount(): Promise<void> {
  if ((await store.users.count()) > 0) return;

  const password = config.adminPassword;
  if (password.length < 10) {
    throw new Error(
      'Aucun compte admin en base : définissez ADMIN_PASSWORD (10 caractères minimum) dans le .env, ' +
        'ou lancez `npm run admin:create`.',
    );
  }
  await store.users.upsertAdmin(config.adminUsername, password);
  console.log(`[setup] compte administrateur « ${config.adminUsername} » créé`);
}

/** Tâches périodiques. Renvoie une fonction d'arrêt. */
export function startJobs(): () => void {
  const EVERY = 15 * 60 * 1000;

  const snapshot = async () => {
    try {
      const settings = await store.settings.get();
      if (settings.enableStats) await store.stats.snapshot();
    } catch (err) {
      console.error('[jobs] relevé d’audience impossible :', (err as Error).message);
    }
  };

  const timer = setInterval(snapshot, EVERY);
  timer.unref();
  void snapshot();
  return () => clearInterval(timer);
}
