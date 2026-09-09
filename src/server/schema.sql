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

CREATE INDEX IF NOT EXISTS news_status_published_idx
  ON news (status, published_at DESC);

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

-- Historique d'audience, alimenté par un cron ou l'API AzuraCast
CREATE TABLE IF NOT EXISTS listener_stats (
  id          BIGSERIAL PRIMARY KEY,
  station_id  UUID REFERENCES stations(id) ON DELETE CASCADE,
  listeners   INTEGER NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS listener_stats_recorded_idx
  ON listener_stats (recorded_at DESC);