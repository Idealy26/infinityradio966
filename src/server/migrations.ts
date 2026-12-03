/**
 * Migrations de la base, appliquées automatiquement au démarrage du serveur
 * (ou via `npm run db:migrate`). Ne jamais modifier une migration déjà
 * déployée : en ajouter une nouvelle à la fin de la liste.
 */
export interface Migration {
  id: string;
  sql: string;
}

export const migrations: Migration[] = [
  {
    // Schéma d'origine. Tout est en IF NOT EXISTS : sans effet sur une base existante.
    id: '001_initial',
    sql: `
      CREATE EXTENSION IF NOT EXISTS pgcrypto;

      CREATE TABLE IF NOT EXISTS admin_users (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username      TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        display_name  TEXT NOT NULL DEFAULT 'Administrateur',
        role          TEXT NOT NULL DEFAULT 'admin',
        created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS stations (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name         TEXT NOT NULL,
        genre        TEXT NOT NULL DEFAULT '',
        description  TEXT NOT NULL DEFAULT '',
        frequency    TEXT NOT NULL DEFAULT '',
        stream_url   TEXT NOT NULL DEFAULT '',
        cover_image  TEXT NOT NULL DEFAULT '',
        color        TEXT NOT NULL DEFAULT '#FF4D6D',
        listeners    INTEGER NOT NULL DEFAULT 0,
        is_live      BOOLEAN NOT NULL DEFAULT true,
        current_show TEXT,
        uptime       TEXT NOT NULL DEFAULT '100%',
        sort_order   INTEGER NOT NULL DEFAULT 0,
        created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS shows (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title         TEXT NOT NULL,
        host          TEXT NOT NULL DEFAULT '',
        description   TEXT NOT NULL DEFAULT '',
        schedule      TEXT NOT NULL DEFAULT '',
        image_url     TEXT NOT NULL DEFAULT '',
        category      TEXT NOT NULL DEFAULT 'emission',
        duration      TEXT NOT NULL DEFAULT '',
        is_active     BOOLEAN NOT NULL DEFAULT true,
        avg_listeners INTEGER NOT NULL DEFAULT 0,
        created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS news (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title        TEXT NOT NULL,
        excerpt      TEXT NOT NULL DEFAULT '',
        content      TEXT NOT NULL DEFAULT '',
        category     TEXT NOT NULL DEFAULT 'Monde',
        image_url    TEXT NOT NULL DEFAULT '',
        read_time    INTEGER NOT NULL DEFAULT 3,
        status       TEXT NOT NULL DEFAULT 'draft',
        views        INTEGER NOT NULL DEFAULT 0,
        published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS news_status_published_idx ON news (status, published_at DESC);

      CREATE TABLE IF NOT EXISTS schedule_slots (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        show_id    UUID REFERENCES shows(id) ON DELETE SET NULL,
        title      TEXT NOT NULL,
        host       TEXT NOT NULL DEFAULT '',
        day        SMALLINT NOT NULL CHECK (day BETWEEN 0 AND 6),
        start_hour SMALLINT NOT NULL CHECK (start_hour BETWEEN 0 AND 23),
        end_hour   SMALLINT NOT NULL CHECK (end_hour BETWEEN 1 AND 24),
        color      TEXT NOT NULL DEFAULT '#6C63FF',
        CHECK (end_hour > start_hour)
      );

      CREATE TABLE IF NOT EXISTS team_members (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name       TEXT NOT NULL,
        role       TEXT NOT NULL DEFAULT '',
        emoji      TEXT NOT NULL DEFAULT '🎙️',
        color      TEXT NOT NULL DEFAULT '#A29BFE',
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS settings (
        key   TEXT PRIMARY KEY,
        value JSONB NOT NULL
      );

      CREATE TABLE IF NOT EXISTS listener_stats (
        id          BIGSERIAL PRIMARY KEY,
        station_id  UUID REFERENCES stations(id) ON DELETE CASCADE,
        listeners   INTEGER NOT NULL,
        recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS listener_stats_recorded_idx ON listener_stats (recorded_at DESC);
    `,
  },
  {
    id: '002_production',
    sql: `
      -- Comptes : activation, dernière connexion, révocation des sessions
      ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS is_active     BOOLEAN NOT NULL DEFAULT true;
      ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
      ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
      UPDATE admin_users SET role = 'admin' WHERE role NOT IN ('admin', 'editor');
      ALTER TABLE admin_users ADD CONSTRAINT admin_users_role_check CHECK (role IN ('admin', 'editor'));

      -- Contraintes de cohérence sur les contenus
      UPDATE shows SET category = 'emission' WHERE category NOT IN ('emission', 'musique', 'actualite');
      ALTER TABLE shows ADD CONSTRAINT shows_category_check CHECK (category IN ('emission', 'musique', 'actualite'));
      UPDATE news SET status = 'draft' WHERE status NOT IN ('published', 'draft');
      ALTER TABLE news ADD CONSTRAINT news_status_check CHECK (status IN ('published', 'draft'));

      -- Index utiles aux pages publiques
      CREATE INDEX IF NOT EXISTS shows_active_idx      ON shows (is_active, created_at);
      CREATE INDEX IF NOT EXISTS schedule_day_hour_idx ON schedule_slots (day, start_hour);

      -- Messages du formulaire de contact
      CREATE TABLE IF NOT EXISTS contact_messages (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name       TEXT NOT NULL,
        email      TEXT NOT NULL,
        message    TEXT NOT NULL,
        is_read    BOOLEAN NOT NULL DEFAULT false,
        ip         TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS contact_messages_created_idx ON contact_messages (created_at DESC);

      -- Abonnés à la newsletter
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email      TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS newsletter_email_unique ON newsletter_subscribers (lower(email));

      -- Paramètres devenus inutiles (doublons de la station ou options sans effet)
      DELETE FROM settings WHERE key IN
        ('streamUrl', 'frequency', 'maxListeners', 'bitrateMP3', 'bitrateAAC', 'enableLive', 'enableAutoDJ');
    `,
  },
];
