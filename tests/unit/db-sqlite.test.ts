import { beforeEach, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import type Database from 'better-sqlite3'

import { createTestDb } from '@/db'
import { ensureSchema } from '@/db'
import { schema } from '@/db/schema'
import { albums, anime, comments, genres, movie, reviews, users } from '@/db/schema'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { listReviews } from '@/lib/data/reviews'
import { parseListFilters } from '@/lib/search-params'

/**
 * SQLite data-layer tests. All ORM assertions run against an in-memory
 * database (`createTestDb()`), never the file-based singleton, so the test
 * run never touches `data/dumb.db`.
 */

let testDb: Database.Database
let orm: ReturnType<typeof drizzle<typeof schema>>

beforeEach(() => {
  testDb = createTestDb()
  orm = drizzle(testDb, { schema })
})

describe('db schema', () => {
  it('keeps foreign keys on and the schema idempotent', () => {
    expect(testDb.pragma('foreign_keys', { simple: true })).toBe(1)
    expect(() => ensureSchema(testDb)).not.toThrow()
    expect(() => ensureSchema(testDb)).not.toThrow()
  })

  it('creates all 7 business tables and 3 junction tables', () => {
    const tables = (
      testDb
        .prepare(
          `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`,
        )
        .all() as { name: string }[]
    ).map((row) => row.name)

    for (const expected of [
      'users',
      'genres',
      'albums',
      'reviews',
      'anime',
      'movie',
      'comments',
      'album_genres',
      'anime_genres',
      'movie_genres',
    ]) {
      expect(tables).toContain(expected)
    }
  })

  it('rejects comments with zero or two targets (single-target CHECK)', () => {
    testDb.prepare(`INSERT INTO users (username, email, password_hash) VALUES ('u', 'u@d.com', 'x')`).run()

    // zero targets
    expect(() =>
      testDb.prepare(`INSERT INTO comments (user_id, content) VALUES (1, 'no target')`).run(),
    ).toThrow(/CHECK|one_target/i)

    // two targets
    testDb.prepare(`INSERT INTO albums (title, artist) VALUES ('a', 'b')`).run()
    testDb
      .prepare(
        `INSERT INTO reviews (slug, album_id, author_id, title, content_html, score) VALUES ('r', 1, 1, 't', '<p/>', 8)`,
      )
      .run()
    testDb
      .prepare(
        `INSERT INTO anime (slug, author_id, title, content_html, score, studio) VALUES ('an', 1, 't', '<p/>', 8, 's')`,
      )
      .run()

    expect(() =>
      testDb
        .prepare(`INSERT INTO comments (user_id, content, review_id, anime_id) VALUES (1, 'two targets', 1, 1)`)
        .run(),
    ).toThrow(/CHECK|one_target/i)

    // exactly one target passes
    expect(() =>
      testDb.prepare(`INSERT INTO comments (user_id, content, review_id) VALUES (1, 'ok', 1)`).run(),
    ).not.toThrow()
  })

  it('enforces the score 0..10 CHECK on all three content tables', () => {
    testDb.prepare(`INSERT INTO users (username, email, password_hash) VALUES ('u', 'u@d.com', 'x')`).run()
    testDb.prepare(`INSERT INTO albums (title, artist) VALUES ('a', 'b')`).run()

    const insertReview = testDb.prepare(
      `INSERT INTO reviews (slug, album_id, author_id, title, content_html, score) VALUES (?, 1, 1, 't', '<p/>', ?)`,
    )
    const insertAnime = testDb.prepare(
      `INSERT INTO anime (slug, author_id, title, content_html, score, studio) VALUES (?, 1, 't', '<p/>', ?, 's')`,
    )
    const insertMovie = testDb.prepare(
      `INSERT INTO movie (slug, author_id, title, content_html, score, director) VALUES (?, 1, 't', '<p/>', ?, 'd')`,
    )

    expect(() => insertReview.run('r-low', -0.1)).toThrow(/CHECK|score/i)
    expect(() => insertReview.run('r-high', 10.1)).toThrow(/CHECK|score/i)
    expect(() => insertReview.run('r-ok', 9.5)).not.toThrow()

    expect(() => insertAnime.run('an-low', 10.5)).toThrow(/CHECK|score/i)
    expect(() => insertAnime.run('an-ok', 0)).not.toThrow()

    expect(() => insertMovie.run('mv-low', -1)).toThrow(/CHECK|score/i)
    expect(() => insertMovie.run('mv-ok', 10)).not.toThrow()
  })

  it('stores and reads JSON columns (tracks / actors) transparently', () => {
    testDb.prepare(`INSERT INTO users (username, email, password_hash) VALUES ('u', 'u@d.com', 'x')`).run()
    testDb.prepare(`INSERT INTO albums (title, artist) VALUES ('a', 'b')`).run()

    testDb
      .prepare(
        `INSERT INTO reviews (slug, album_id, author_id, title, content_html, score, tracks) VALUES ('r', 1, 1, 't', '<p/>', 8, ?)`,
      )
      .run(JSON.stringify(['Nude', '*Weird Fishes/Arpeggi⭐']))

    const reviewRow = testDb.prepare(`SELECT tracks FROM reviews WHERE slug='r'`).get() as { tracks: string }
    expect(JSON.parse(reviewRow.tracks)).toEqual(['Nude', '*Weird Fishes/Arpeggi⭐'])

    testDb
      .prepare(
        `INSERT INTO movie (slug, author_id, title, content_html, score, director, actors) VALUES ('m', 1, 't', '<p/>', 7, 'd', ?)`,
      )
      .run(JSON.stringify(['张震', '杨静怡']))

    const movieRow = testDb.prepare(`SELECT actors FROM movie WHERE slug='m'`).get() as { actors: string }
    expect(JSON.parse(movieRow.actors)).toEqual(['张震', '杨静怡'])
  })

  it('cascades comment deletes with their parent and target rows', () => {
    testDb.prepare(`INSERT INTO users (username, email, password_hash) VALUES ('u', 'u@d.com', 'x')`).run()
    testDb.prepare(`INSERT INTO albums (title, artist) VALUES ('a', 'b')`).run()
    testDb
      .prepare(
        `INSERT INTO reviews (slug, album_id, author_id, title, content_html, score) VALUES ('r', 1, 1, 't', '<p/>', 8)`,
      )
      .run()
    testDb.prepare(`INSERT INTO comments (user_id, content, review_id) VALUES (1, 'root', 1)`).run()
    testDb
      .prepare(`INSERT INTO comments (user_id, content, parent_id, review_id) VALUES (1, 'reply', 1, 1)`)
      .run()

    expect((testDb.prepare(`SELECT COUNT(*) n FROM comments`).get() as { n: number }).n).toBe(2)

    testDb.prepare(`DELETE FROM reviews WHERE slug='r'`).run()
    expect((testDb.prepare(`SELECT COUNT(*) n FROM comments`).get() as { n: number }).n).toBe(0)
  })

  it('round-trips content through the Drizzle ORM (relations + JSON columns)', async () => {
    const userId = (
      await orm
        .insert(users)
        .values({ username: 'orm-user', email: 'orm@dumb.com', passwordHash: 'x', role: 'ADMIN', status: 'ENABLED' })
        .returning({ id: users.id })
    )[0].id

    const genreIds = (
      await orm
        .insert(genres)
        .values([
          { name: '电子', slug: 'electronic' },
          { name: '艺术流行', slug: 'art-pop' },
        ])
        .returning({ id: genres.id })
    ).map((row) => row.id)

    const albumId = (
      await orm
        .insert(albums)
        .values({ title: 'choke enough', artist: 'Oklou', updatedAt: new Date() })
        .returning({ id: albums.id })
    )[0].id

    for (const genreId of genreIds) {
      await orm.insert(albumGenresTable).values({ albumId, genreId }).onConflictDoNothing()
    }

    await orm.insert(reviews).values({
      slug: 'orm-review',
      albumId,
      authorId: userId,
      title: 'Oklou - choke enough',
      contentHtml: '<p>正文</p>',
      tracks: ['endless', '*choke enough⭐'],
      score: 9.3,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      updatedAt: new Date(),
    })

    const read = await orm.query.reviews.findFirst({
      where: eq(reviews.slug, 'orm-review'),
      with: {
        album: { with: { albumGenres: { with: { genre: true } } } },
        author: true,
      },
    })

    expect(read?.score).toBe(9.3) // REAL column → plain number
    expect(read?.tracks).toEqual(['endless', '*choke enough⭐']) // JSON column → string[]
    expect(read?.album.albumGenres.map((g) => g.genre.slug).sort()).toEqual(['art-pop', 'electronic'])
    expect(read?.author.username).toBe('orm-user')

    // movie JSON actors roundtrip through the ORM
    await orm.insert(movie).values({
      slug: 'orm-movie',
      authorId: userId,
      title: 'T',
      contentHtml: '<p/>',
      score: 7.5,
      director: 'D',
      actors: ['张震', '杨静怡'],
      status: 'DRAFT',
      updatedAt: new Date(),
    })
    const movieRead = await orm.query.movie.findFirst({ where: eq(movie.slug, 'orm-movie') })
    expect(movieRead?.actors).toEqual(['张震', '杨静怡'])

    // comment CHECK via ORM insert as well
    await expect(
      orm.insert(comments).values({ userId, content: 'bad', animeId: null, movieId: null, reviewId: null }),
    ).rejects.toThrow(/CHECK|one_target/i)
  })

  it('listReviews({ q }) searches review title / album title / artist without a JOIN crash (Blocker #2 regression)', async () => {
    const userId = (
      await orm
        .insert(users)
        .values({ username: 'q-user', email: 'q@dumb.com', passwordHash: 'x', role: 'ADMIN', status: 'ENABLED' })
        .returning({ id: users.id })
    )[0].id

    const makeAlbum = (title: string, artist: string) =>
      orm.insert(albums).values({ title, artist, updatedAt: new Date() }).returning({ id: albums.id }).then((r) => r[0].id)

    const oklouAlbum = await makeAlbum('choke enough', 'Oklou')
    const radioheadAlbum = await makeAlbum('In Rainbows', 'Radiohead')
    const plainAlbum = await makeAlbum('Self Titled', 'Nobody Known')

    await orm.insert(reviews).values([
      {
        slug: 'q-oklou',
        albumId: oklouAlbum,
        authorId: userId,
        title: 'Oklou - choke enough',
        contentHtml: '<p>x</p>',
        score: 9.3,
        status: 'PUBLISHED',
        publishedAt: new Date('2025-02-14'),
        updatedAt: new Date(),
      },
      {
        slug: 'q-radiohead',
        albumId: radioheadAlbum,
        authorId: userId,
        title: 'Radiohead - In Rainbows',
        contentHtml: '<p>x</p>',
        score: 9.5,
        status: 'PUBLISHED',
        publishedAt: new Date('2025-03-01'),
        updatedAt: new Date(),
      },
      {
        slug: 'q-plain',
        albumId: plainAlbum,
        authorId: userId,
        title: 'Nobody Known - Self Titled',
        contentHtml: '<p>x</p>',
        score: 7,
        status: 'PUBLISHED',
        publishedAt: new Date('2025-04-01'),
        updatedAt: new Date(),
      },
    ])

    const filters = (q: string) =>
      parseListFilters({ q, page: '1' }, { pageSize: 24 })

    // by artist name (album column — the one that crashed before the fix)
    const byArtist = await listReviews(filters('oklou'), orm)
    expect(byArtist.total).toBe(1)
    expect(byArtist.items[0]?.slug).toBe('q-oklou')
    expect(byArtist.items[0]?.album.artist).toBe('Oklou')

    // by album title
    const byAlbumTitle = await listReviews(filters('In Rainbows'), orm)
    expect(byAlbumTitle.total).toBe(1)
    expect(byAlbumTitle.items[0]?.slug).toBe('q-radiohead')

    // by review title
    const byReviewTitle = await listReviews(filters('choke enough'), orm)
    expect(byReviewTitle.total).toBe(1)
    expect(byReviewTitle.items[0]?.slug).toBe('q-oklou')

    // no match → empty page, still no crash
    const noMatch = await listReviews(filters('完全不存在的关键词'), orm)
    expect(noMatch.total).toBe(0)
    expect(noMatch.items).toEqual([])
  })
})

// aliased import so the junction table name does not shadow the `anime` column set
import { albumGenres as albumGenresTable, anime as _anime, comments as _comments } from '@/db/schema'
void _anime
void _comments
void anime
