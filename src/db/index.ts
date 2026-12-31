import fs from 'node:fs'
import path from 'node:path'

import Database from 'better-sqlite3'
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'

import * as schema from './schema'

/**
 * SQLite (better-sqlite3) connection for DUMB SIGNAL.
 *
 * The database file lives at `DATABASE_PATH` (default `./data/dumb.db`).
 * The directory is created automatically, WAL + foreign keys are enabled at
 * startup and `ensureSchema()` runs once so a fresh install works with zero
 * migration commands. Everything still matches `drizzle-kit push` output.
 */

type Schema = typeof schema
export type AppDatabase = BetterSQLite3Database<Schema>

/** Idempotent DDL: 7 business tables + 3 join tables, all CHECK constraints, FKs and indexes. */
export function ensureSchema(sqlite: Database.Database): void {
  sqlite.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar TEXT,
      role TEXT NOT NULL DEFAULT 'USER',
      status TEXT NOT NULL DEFAULT 'ENABLED',
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS users_username_key ON users (username);
    CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (email);

    CREATE TABLE IF NOT EXISTS genres (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS genres_name_key ON genres (name);
    CREATE UNIQUE INDEX IF NOT EXISTS genres_slug_key ON genres (slug);

    CREATE TABLE IF NOT EXISTS albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      cover_image TEXT,
      release_date INTEGER,
      label TEXT,
      description TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS albums_artist_title_key ON albums (artist, title);
    CREATE INDEX IF NOT EXISTS albums_artist_idx ON albums (artist);

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL,
      album_id INTEGER NOT NULL REFERENCES albums (id) ON DELETE RESTRICT ON UPDATE CASCADE,
      author_id INTEGER NOT NULL REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
      title TEXT NOT NULL,
      excerpt TEXT,
      content_html TEXT NOT NULL,
      cover_image TEXT,
      tracks TEXT NOT NULL DEFAULT '[]',
      mv_url TEXT,
      background_image TEXT,
      score REAL NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'DRAFT',
      published_at INTEGER,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
      CHECK (score >= 0 AND score <= 10)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS reviews_slug_key ON reviews (slug);
    CREATE INDEX IF NOT EXISTS reviews_status_published_at_idx ON reviews (status, published_at DESC);
    CREATE INDEX IF NOT EXISTS reviews_album_id_idx ON reviews (album_id);
    CREATE INDEX IF NOT EXISTS reviews_author_id_idx ON reviews (author_id);

    CREATE TABLE IF NOT EXISTS anime (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL,
      author_id INTEGER NOT NULL REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
      title TEXT NOT NULL,
      excerpt TEXT,
      content_html TEXT NOT NULL,
      cover_image TEXT,
      background_image TEXT,
      score REAL NOT NULL,
      studio TEXT NOT NULL,
      release_date INTEGER,
      views INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'DRAFT',
      published_at INTEGER,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
      CHECK (score >= 0 AND score <= 10)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS anime_slug_key ON anime (slug);
    CREATE INDEX IF NOT EXISTS anime_status_published_at_idx ON anime (status, published_at DESC);
    CREATE INDEX IF NOT EXISTS anime_author_id_idx ON anime (author_id);

    CREATE TABLE IF NOT EXISTS movie (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL,
      author_id INTEGER NOT NULL REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
      title TEXT NOT NULL,
      excerpt TEXT,
      content_html TEXT NOT NULL,
      cover_image TEXT,
      background_image TEXT,
      score REAL NOT NULL,
      director TEXT NOT NULL,
      actors TEXT NOT NULL DEFAULT '[]',
      region TEXT,
      release_date INTEGER,
      views INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'DRAFT',
      published_at INTEGER,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
      CHECK (score >= 0 AND score <= 10)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS movie_slug_key ON movie (slug);
    CREATE INDEX IF NOT EXISTS movie_status_published_at_idx ON movie (status, published_at DESC);
    CREATE INDEX IF NOT EXISTS movie_author_id_idx ON movie (author_id);

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
      content TEXT NOT NULL,
      parent_id INTEGER REFERENCES comments (id) ON DELETE CASCADE ON UPDATE CASCADE,
      review_id INTEGER REFERENCES reviews (id) ON DELETE CASCADE ON UPDATE CASCADE,
      anime_id INTEGER REFERENCES anime (id) ON DELETE CASCADE ON UPDATE CASCADE,
      movie_id INTEGER REFERENCES movie (id) ON DELETE CASCADE ON UPDATE CASCADE,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
      CHECK (
        (CASE WHEN review_id IS NOT NULL THEN 1 ELSE 0 END)
        + (CASE WHEN anime_id IS NOT NULL THEN 1 ELSE 0 END)
        + (CASE WHEN movie_id IS NOT NULL THEN 1 ELSE 0 END)
        = 1
      )
    );
    CREATE INDEX IF NOT EXISTS comments_review_id_created_at_idx ON comments (review_id, created_at);
    CREATE INDEX IF NOT EXISTS comments_anime_id_created_at_idx ON comments (anime_id, created_at);
    CREATE INDEX IF NOT EXISTS comments_movie_id_created_at_idx ON comments (movie_id, created_at);
    CREATE INDEX IF NOT EXISTS comments_parent_id_idx ON comments (parent_id);
    CREATE INDEX IF NOT EXISTS comments_user_id_idx ON comments (user_id);

    CREATE TABLE IF NOT EXISTS album_genres (
      album_id INTEGER NOT NULL REFERENCES albums (id) ON DELETE CASCADE ON UPDATE CASCADE,
      genre_id INTEGER NOT NULL REFERENCES genres (id) ON DELETE CASCADE ON UPDATE CASCADE,
      PRIMARY KEY (album_id, genre_id)
    );
    CREATE INDEX IF NOT EXISTS album_genres_genre_id_idx ON album_genres (genre_id);

    CREATE TABLE IF NOT EXISTS anime_genres (
      anime_id INTEGER NOT NULL REFERENCES anime (id) ON DELETE CASCADE ON UPDATE CASCADE,
      genre_id INTEGER NOT NULL REFERENCES genres (id) ON DELETE CASCADE ON UPDATE CASCADE,
      PRIMARY KEY (anime_id, genre_id)
    );
    CREATE INDEX IF NOT EXISTS anime_genres_genre_id_idx ON anime_genres (genre_id);

    CREATE TABLE IF NOT EXISTS movie_genres (
      movie_id INTEGER NOT NULL REFERENCES movie (id) ON DELETE CASCADE ON UPDATE CASCADE,
      genre_id INTEGER NOT NULL REFERENCES genres (id) ON DELETE CASCADE ON UPDATE CASCADE,
      PRIMARY KEY (movie_id, genre_id)
    );
    CREATE INDEX IF NOT EXISTS movie_genres_genre_id_idx ON movie_genres (genre_id);
  `)
}

function connectSqlite(dbPath: string): Database.Database {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true })
  }

  const sqlite = new Database(dbPath)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  sqlite.pragma('busy_timeout = 5000')

  ensureSchema(sqlite)
  return sqlite
}

// One connection per process (survives HMR in dev via globalThis, like the old Prisma client).
const globalForDb = globalThis as unknown as {
  dumbSqlite?: Database.Database
}

function getOrCreateSqlite(): Database.Database {
  if (!globalForDb.dumbSqlite) {
    const dbPath = process.env.DATABASE_PATH || './data/dumb.db'
    globalForDb.dumbSqlite = connectSqlite(dbPath)
  }
  return globalForDb.dumbSqlite
}

export const sqlite: Database.Database = new Proxy({} as Database.Database, {
  get(_target, prop, receiver) {
    const instance = getOrCreateSqlite() as unknown as Record<string | symbol, unknown>
    const value = instance[prop]
    return typeof value === 'function' ? value.bind(instance) : value
  },
  has(_target, prop) {
    return prop in (getOrCreateSqlite() as unknown as object)
  },
})

export const db: AppDatabase = drizzle(sqlite, { schema })

export { schema }

/** In-memory database with foreign keys + schema, for unit tests. */
export function createTestDb(): Database.Database {
  const sqlite = new Database(':memory:')
  sqlite.pragma('foreign_keys = ON')
  ensureSchema(sqlite)
  return sqlite
}
