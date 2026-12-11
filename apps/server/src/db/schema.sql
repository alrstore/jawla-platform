-- مخطط قاعدة بيانات منصة جولة — PostgreSQL
-- المرحلة 1: توثيق فقط، لا تُطبَّق بعد. تُفعَّل مع المرحلة 2.
-- (الأسماء والحقول من الدليل الشامل — الجزء الثالث، قسم 3)

CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  q_id        BIGINT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  level       INT NOT NULL DEFAULT 1,
  xp          INT NOT NULL DEFAULT 0,
  coins       INT NOT NULL DEFAULT 0,
  role        TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('streamer','player','admin')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS teams (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  captain_id  UUID REFERENCES users(id),
  category    TEXT,
  locked      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS team_members (
  team_id     UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member','reserve')),
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id, user_id)
);

CREATE TABLE IF NOT EXISTS rooms (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        CHAR(4) UNIQUE NOT NULL,
  game        TEXT NOT NULL,
  host_id     UUID REFERENCES users(id),
  status      TEXT NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby','playing','finished')),
  settings    JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS room_players (
  room_id     UUID REFERENCES rooms(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  team        TEXT,
  score       INT NOT NULL DEFAULT 0,
  eliminated  BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (room_id, user_id)
);

CREATE TABLE IF NOT EXISTS games (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'broadcast' CHECK (kind IN ('broadcast','gathering','both')),
  min_players INT NOT NULL DEFAULT 2,
  max_players INT NOT NULL DEFAULT 40,
  active      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS scores (
  room_id     UUID REFERENCES rooms(id) ON DELETE CASCADE,
  team_id     UUID REFERENCES teams(id) ON DELETE CASCADE,
  points      INT NOT NULL DEFAULT 0,
  eliminations INT NOT NULL DEFAULT 0,
  PRIMARY KEY (room_id, team_id)
);

CREATE TABLE IF NOT EXISTS tournaments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  days        INT NOT NULL DEFAULT 4,
  status      TEXT NOT NULL DEFAULT 'draft',
  final_pack_id UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tournament_days (
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  day         INT NOT NULL,
  qualified_teams JSONB NOT NULL DEFAULT '[]',
  state       TEXT NOT NULL DEFAULT 'pending',
  PRIMARY KEY (tournament_id, day)
);

CREATE TABLE IF NOT EXISTS final_packs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  encrypted_blob BYTEA NOT NULL,
  key_hint      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS coins_ledger (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  amount      INT NOT NULL,
  kind        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS friends (
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  friend_id   UUID REFERENCES users(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'pending',
  PRIMARY KEY (user_id, friend_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  to_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','basic','full')),
  platform    TEXT,
  expires_at  TIMESTAMPTZ,
  PRIMARY KEY (user_id)
);

CREATE TABLE IF NOT EXISTS moderators (
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  streamer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  permissions JSONB NOT NULL DEFAULT '{}',
  PRIMARY KEY (user_id, streamer_id)
);

CREATE TABLE IF NOT EXISTS overlay_settings (
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL,
  config      JSONB NOT NULL DEFAULT '{}',
  PRIMARY KEY (user_id, kind)
);
