# 📻 Infinity Radio 96.6 FM

Site web et console d'administration d'Infinity Radio (Tolagnaro).

- **Site public** : direct audio, grille des programmes, émissions, actualités, équipe, contact, newsletter.
- **Administration** (`/admin`) : antenne, émissions, grille, articles (brouillons et publication programmée), équipe, messages, abonnés, paramètres, comptes utilisateurs, statistiques d'audience.

**Stack** : React 19 + React Router 7 (Vite) · Express 5 · PostgreSQL 16 · TypeScript.
Un seul serveur sert l'API, le site et les images envoyées, sur un seul port.

---

## 1. Prérequis

- Node.js 20 ou plus récent (22 conseillé)
- PostgreSQL 14 ou plus récent (16 conseillé), ou Docker

## 2. Installation en local

```bash
npm install
cp .env.example .env        # puis remplir les valeurs (voir section 4)
```

Créez la base de données si elle n'existe pas encore :

```bash
# soit avec Docker (base uniquement) :
docker compose up -d db
# soit avec un PostgreSQL déjà installé :
createdb radio
```

Lancez le serveur :

```bash
npm run dev                 # http://localhost:3001
npm run db:seed             # facultatif : contenu de démonstration (base vide uniquement)
```

Au démarrage, le serveur :

1. applique automatiquement les migrations de la base ;
2. crée le compte administrateur défini par `ADMIN_USERNAME` / `ADMIN_PASSWORD`, si aucun compte n'existe.

En mode développement, Vite tourne dans Express : le site, l'API et le rechargement à chaud partagent le port 3001.

## 3. Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement avec rechargement |
| `npm run build` | Compile le site (`dist/`) et le serveur (`build/`) |
| `npm start` | Lance la version de production (après `build`) |
| `npm run typecheck` / `npm run lint` | Vérifications TypeScript et ESLint |
| `npm run db:migrate` | Applique les migrations sans démarrer le serveur |
| `npm run db:seed` | Insère le contenu de démonstration (`-- --force` pour forcer) |
| `npm run admin:create -- <identifiant>` | Crée un compte administrateur (mot de passe demandé) |
| `npm run admin:password -- <identifiant>` | Réinitialise le mot de passe d'un compte |

Si vous avez oublié le mot de passe administrateur, utilisez `npm run admin:password -- admin`.

## 4. Variables d'environnement

Toutes les variables sont documentées dans [.env.example](.env.example).

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` ou `production` |
| `PORT` | Port HTTP (3001 par défaut) |
| `DATABASE_URL` | Connexion PostgreSQL |
| `DATABASE_SSL` | `true` si l'hébergeur impose SSL (Neon, Render, Supabase…) |
| `JWT_SECRET` | **Obligatoire en production**, au moins 32 caractères aléatoires. Pour en générer un : `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Premier compte administrateur ; mot de passe de 10 caractères minimum |
| `TRUST_PROXY` | Nombre de reverse proxys devant l'app (`1` derrière Nginx, `0` sinon) |
| `COOKIE_SECURE` | `true` en HTTPS ; `false` seulement en local sans HTTPS |
| `UPLOAD_DIR` | Dossier des images envoyées depuis l'admin |
| `POSTGRES_PASSWORD` | Mot de passe de la base, utilisé uniquement par `docker-compose.yml` |

> ⚠️ Ne versionnez jamais `.env` : il est déjà listé dans `.gitignore`.

## 5. Mise en production

### Option A : Docker Compose (recommandé)

```bash
cp .env.example .env    # renseigner POSTGRES_PASSWORD, JWT_SECRET, ADMIN_PASSWORD
docker compose up -d --build
```

- L'application écoute sur `127.0.0.1:3001` ; placez un reverse proxy HTTPS devant (voir plus bas).
- Les données sont conservées dans les volumes `radio-pgdata` (base) et `radio-uploads` (images).
- Pour lancer les commandes d'administration dans le conteneur :
  `docker compose exec app node build/server/cli.js reset-password admin`

### Option B : serveur Node classique (VPS)

```bash
npm ci
npm run build
NODE_ENV=production npm start       # ou via pm2 / systemd
```

### Reverse proxy HTTPS (Nginx)

```nginx
server {
    server_name radio.example.mg;
    client_max_body_size 6m;            # envois d'images (5 Mo maximum)

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Ajoutez ensuite le certificat avec `certbot --nginx`, puis gardez `TRUST_PROXY=1` et `COOKIE_SECURE=true`.

### Sauvegardes

- **Base** : `docker compose exec db pg_dump -U radio radio > sauvegarde.sql`
- **Images** : le dossier `uploads/` (ou le volume `radio-uploads`)

## 6. Utiliser l'administration

Ouvrez `/admin` et connectez-vous avec le compte créé au premier démarrage, puis changez son mot de passe dans **Mon compte**.

| Rubrique | Contenu |
|---|---|
| Tableau de bord | Antenne, statistiques, audience (24 h / 7 j / 30 j), messages récents |
| Antenne | Stations et URL du flux audio, statut « en direct », émission en cours |
| Émissions / Grille | Catalogue des émissions et créneaux hebdomadaires (les chevauchements sont refusés) |
| Actualités | Articles en brouillon ou publiés ; une date future programme la publication |
| Équipe | Membres affichés sur « À propos », dans l'ordre choisi |
| Messages / Newsletter | Formulaire de contact ; abonnés exportables en CSV |
| Paramètres *(admin)* | Identité, contacts, réseaux sociaux, activation des formulaires et des statistiques |
| Comptes *(admin)* | Rôles **admin** (accès complet) et **éditeur** (contenu uniquement) |

## 7. Sécurité

- Sessions dans un cookie httpOnly, révoquées dès qu'un mot de passe, un rôle ou un statut change.
- Tentatives de connexion limitées (10 par 15 minutes) ; formulaires publics limités et protégés contre les robots.
- Protection CSRF par vérification de l'origine des requêtes ; en-têtes de sécurité via helmet.
- Images envoyées vérifiées par leur contenu réel (JPEG, PNG, WebP ou GIF, 5 Mo maximum).
- Toutes les entrées validées côté serveur ; requêtes SQL paramétrées.

## 8. Structure

```
src/
├── server/            API Express
│   ├── index.ts       démarrage, middlewares, arrêt propre
│   ├── config.ts      variables d'environnement
│   ├── db.ts          pool PostgreSQL et migrations
│   ├── migrations.ts  schéma versionné
│   ├── storage.ts     accès aux données
│   ├── schemas.ts     règles de validation
│   ├── auth.ts        sessions, rôles, limites de requêtes
│   ├── uploads.ts     envoi d'images
│   ├── routes/        public.ts (site) et admin.ts (console)
│   └── cli.ts         commandes db:* et admin:*
├── admin/             console d'administration (chargée à la demande)
├── pages/             pages du site public
├── components/        composants partagés
├── hooks/  context/  lib/
└── types.ts           types communs au client et au serveur
```
