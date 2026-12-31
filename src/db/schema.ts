import { relations, sql } from 'drizzle-orm'
import {
  type AnySQLiteColumn,
  check,
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'

/**
 * Drizzle schema for DUMB SIGNAL — a 1:1 port of `prisma/schema.prisma` and
 * `prisma/migrations/20261019164915_init/migration.sql` onto SQLite.
 *
 * Conventions (mirroring the Postgres original):
 *  - Timestamps are stored as unix-epoch seconds (`integer` + `mode: 'timestamp'`)
 *    and read back as `Date` objects, so `format.ts` / `.toISOString()` keep working.
 *  - `release_date` (DATE) is also a timestamp at UTC midnight.
 *  - Postgres text arrays (`tracks`, `actors`) become JSON text columns typed as `string[]`.
 *  - `score` is SQLite REAL with a 0..10 CHECK (replaces DECIMAL(3,1)).
 *  - The polymorphic `comments` table keeps its single-target CHECK constraint.
 *
 * `src/db/index.ts#ensureSchema()` executes the equivalent idempotent DDL so a
 * fresh database works with zero migration commands; the definitions here stay
 * in sync for `drizzle-kit push`.
 */

// ---------------------------------------------------------------------------
// users / genres
// ---------------------------------------------------------------------------

export const users = sqliteTable(
  'users',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    username: text('username').notNull(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    avatar: text('avatar'),
    role: text('role').notNull().default('USER'),
    status: text('status').notNull().default('ENABLED'),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [
    uniqueIndex('users_username_key').on(t.username),
    uniqueIndex('users_email_key').on(t.email),
  ],
)

export const genres = sqliteTable(
  'genres',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
  },
  (t) => [
    uniqueIndex('genres_name_key').on(t.name),
    uniqueIndex('genres_slug_key').on(t.slug),
  ],
)

// ---------------------------------------------------------------------------
// albums / reviews
// ---------------------------------------------------------------------------

export const albums = sqliteTable(
  'albums',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    artist: text('artist').notNull(),
    coverImage: text('cover_image'),
    releaseDate: integer('release_date', { mode: 'timestamp' }),
    label: text('label'),
    description: text('description'),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [
    uniqueIndex('albums_artist_title_key').on(t.artist, t.title),
    index('albums_artist_idx').on(t.artist),
  ],
)

export const reviews = sqliteTable(
  'reviews',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull(),
    albumId: integer('album_id')
      .notNull()
      .references(() => albums.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
    authorId: integer('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
    title: text('title').notNull(),
    excerpt: text('excerpt'),
    contentHtml: text('content_html').notNull(),
    coverImage: text('cover_image'),
    tracks: text('tracks', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
    mvUrl: text('mv_url'),
    backgroundImage: text('background_image'),
    score: real('score').notNull(),
    views: integer('views').notNull().default(0),
    status: text('status').notNull().default('DRAFT'),
    publishedAt: integer('published_at', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [
    uniqueIndex('reviews_slug_key').on(t.slug),
    index('reviews_status_published_at_idx').on(t.status, t.publishedAt),
    index('reviews_album_id_idx').on(t.albumId),
    index('reviews_author_id_idx').on(t.authorId),
    check('reviews_score_range', sql`${t.score} >= 0 AND ${t.score} <= 10`),
  ],
)

// ---------------------------------------------------------------------------
// anime / movie
// ---------------------------------------------------------------------------

export const anime = sqliteTable(
  'anime',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull(),
    authorId: integer('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
    title: text('title').notNull(),
    excerpt: text('excerpt'),
    contentHtml: text('content_html').notNull(),
    coverImage: text('cover_image'),
    backgroundImage: text('background_image'),
    score: real('score').notNull(),
    studio: text('studio').notNull(),
    releaseDate: integer('release_date', { mode: 'timestamp' }),
    views: integer('views').notNull().default(0),
    status: text('status').notNull().default('DRAFT'),
    publishedAt: integer('published_at', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [
    uniqueIndex('anime_slug_key').on(t.slug),
    index('anime_status_published_at_idx').on(t.status, t.publishedAt),
    index('anime_author_id_idx').on(t.authorId),
    check('anime_score_range', sql`${t.score} >= 0 AND ${t.score} <= 10`),
  ],
)

export const movie = sqliteTable(
  'movie',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull(),
    authorId: integer('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
    title: text('title').notNull(),
    excerpt: text('excerpt'),
    contentHtml: text('content_html').notNull(),
    coverImage: text('cover_image'),
    backgroundImage: text('background_image'),
    score: real('score').notNull(),
    director: text('director').notNull(),
    actors: text('actors', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
    region: text('region'),
    releaseDate: integer('release_date', { mode: 'timestamp' }),
    views: integer('views').notNull().default(0),
    status: text('status').notNull().default('DRAFT'),
    publishedAt: integer('published_at', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [
    uniqueIndex('movie_slug_key').on(t.slug),
    index('movie_status_published_at_idx').on(t.status, t.publishedAt),
    index('movie_author_id_idx').on(t.authorId),
    check('movie_score_range', sql`${t.score} >= 0 AND ${t.score} <= 10`),
  ],
)

// ---------------------------------------------------------------------------
// comments (polymorphic: exactly one of review/anime/movie must be set)
// ---------------------------------------------------------------------------

const ONE_TARGET_SQL = sql`(
  (CASE WHEN review_id IS NOT NULL THEN 1 ELSE 0 END)
  + (CASE WHEN anime_id IS NOT NULL THEN 1 ELSE 0 END)
  + (CASE WHEN movie_id IS NOT NULL THEN 1 ELSE 0 END)
  = 1
)`

export const comments = sqliteTable(
  'comments',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    content: text('content').notNull(),
    parentId: integer('parent_id').references((): AnySQLiteColumn => comments.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),
    reviewId: integer('review_id').references(() => reviews.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),
    animeId: integer('anime_id').references(() => anime.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),
    movieId: integer('movie_id').references(() => movie.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [
    index('comments_review_id_created_at_idx').on(t.reviewId, t.createdAt),
    index('comments_anime_id_created_at_idx').on(t.animeId, t.createdAt),
    index('comments_movie_id_created_at_idx').on(t.movieId, t.createdAt),
    index('comments_parent_id_idx').on(t.parentId),
    index('comments_user_id_idx').on(t.userId),
    check('comments_one_target', ONE_TARGET_SQL),
  ],
)

// ---------------------------------------------------------------------------
// Many-to-many join tables (explicit, replacing Prisma implicit relations)
// ---------------------------------------------------------------------------

export const albumGenres = sqliteTable(
  'album_genres',
  {
    albumId: integer('album_id')
      .notNull()
      .references(() => albums.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    genreId: integer('genre_id')
      .notNull()
      .references(() => genres.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.albumId, t.genreId] }), index('album_genres_genre_id_idx').on(t.genreId)],
)

export const animeGenres = sqliteTable(
  'anime_genres',
  {
    animeId: integer('anime_id')
      .notNull()
      .references(() => anime.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    genreId: integer('genre_id')
      .notNull()
      .references(() => genres.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.animeId, t.genreId] }), index('anime_genres_genre_id_idx').on(t.genreId)],
)

export const movieGenres = sqliteTable(
  'movie_genres',
  {
    movieId: integer('movie_id')
      .notNull()
      .references(() => movie.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    genreId: integer('genre_id')
      .notNull()
      .references(() => genres.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.movieId, t.genreId] }), index('movie_genres_genre_id_idx').on(t.genreId)],
)

// ---------------------------------------------------------------------------
// Relations (enable `db.query.*` nested reads)
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ many }) => ({
  reviews: many(reviews),
  animes: many(anime),
  movies: many(movie),
  comments: many(comments),
}))

export const genresRelations = relations(genres, ({ many }) => ({
  albumGenres: many(albumGenres),
  animeGenres: many(animeGenres),
  movieGenres: many(movieGenres),
}))

export const albumsRelations = relations(albums, ({ many }) => ({
  reviews: many(reviews),
  albumGenres: many(albumGenres),
}))

export const reviewsRelations = relations(reviews, ({ one, many }) => ({
  album: one(albums, { fields: [reviews.albumId], references: [albums.id] }),
  author: one(users, { fields: [reviews.authorId], references: [users.id] }),
  comments: many(comments),
}))

export const animeRelations = relations(anime, ({ one, many }) => ({
  author: one(users, { fields: [anime.authorId], references: [users.id] }),
  animeGenres: many(animeGenres),
  comments: many(comments),
}))

export const movieRelations = relations(movie, ({ one, many }) => ({
  author: one(users, { fields: [movie.authorId], references: [users.id] }),
  movieGenres: many(movieGenres),
  comments: many(comments),
}))

export const commentsRelations = relations(comments, ({ one, many }) => ({
  user: one(users, { fields: [comments.userId], references: [users.id] }),
  parent: one(comments, {
    relationName: 'comments_replies',
    fields: [comments.parentId],
    references: [comments.id],
  }),
  replies: many(comments, { relationName: 'comments_replies' }),
}))

export const albumGenresRelations = relations(albumGenres, ({ one }) => ({
  album: one(albums, { fields: [albumGenres.albumId], references: [albums.id] }),
  genre: one(genres, { fields: [albumGenres.genreId], references: [genres.id] }),
}))

export const animeGenresRelations = relations(animeGenres, ({ one }) => ({
  anime: one(anime, { fields: [animeGenres.animeId], references: [anime.id] }),
  genre: one(genres, { fields: [animeGenres.genreId], references: [genres.id] }),
}))

export const movieGenresRelations = relations(movieGenres, ({ one }) => ({
  movie: one(movie, { fields: [movieGenres.movieId], references: [movie.id] }),
  genre: one(genres, { fields: [movieGenres.genreId], references: [genres.id] }),
}))

// ---------------------------------------------------------------------------
// Schema object for `drizzle(..., { schema })` and drizzle-kit
// ---------------------------------------------------------------------------

export const schema = {
  users,
  genres,
  albums,
  reviews,
  anime,
  movie,
  comments,
  albumGenres,
  animeGenres,
  movieGenres,
  usersRelations,
  genresRelations,
  albumsRelations,
  reviewsRelations,
  animeRelations,
  movieRelations,
  commentsRelations,
  albumGenresRelations,
  animeGenresRelations,
  movieGenresRelations,
}
