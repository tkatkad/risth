-- ============================================================================
-- Mind Log — Skema Database Cloudflare D1 (SQLite)
-- Digunakan pada Mode B (Opsional Cloudflare D1 + Worker).
-- Jalankan perintah:
--   npx wrangler d1 execute mindlog-db --remote --file=./schema.sql
-- ============================================================================

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  content_md TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  has_locked_blocks INTEGER NOT NULL DEFAULT 0,
  locked_count INTEGER NOT NULL DEFAULT 0,
  cover_image TEXT,
  author TEXT NOT NULL DEFAULT 'Developer Owner',
  reading_time_min INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notes_slug ON notes(slug);
CREATE INDEX IF NOT EXISTS idx_notes_status_updated ON notes(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'image/webp',
  base64_data TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS page_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  viewer_type TEXT NOT NULL CHECK (viewer_type IN ('human', 'bot')),
  bot_name TEXT,
  user_agent TEXT,
  country TEXT,
  referer TEXT,
  viewed_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_views_slug ON page_views(slug);
CREATE INDEX IF NOT EXISTS idx_views_type_bot ON page_views(viewer_type, bot_name);
CREATE INDEX IF NOT EXISTS idx_views_time ON page_views(viewed_at DESC);

-- Tabel pembatasan laju autentikasi (anti brute-force Editor Room)
CREATE TABLE IF NOT EXISTS auth_rate_limits (
  ip_hash TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL,
  locked_until TEXT
);
