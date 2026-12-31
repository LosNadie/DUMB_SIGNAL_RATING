import { asc, desc, sql, type SQL, type AnyColumn } from 'drizzle-orm'

import type { ListFilters } from '@/lib/search-params'
import type { GenreDto } from '@/types/content'

/**
 * Shared query helpers for the Drizzle data modules. SQLite's LIKE is only
 * ASCII-case-insensitive, so lower() both sides for predictable matching.
 */

export function containsIgnoreCase(column: AnyColumn | SQL, needle: string): SQL {
  const escaped = needle.toLowerCase().replace(/[\\%_]/g, (char) => `\\${char}`)
  return sql`lower(${column}) LIKE ${`%${escaped}%`} ESCAPE '\\'`
}

export function orderFor(
  filters: ListFilters,
  columns: { score: AnyColumn; publishedAt: AnyColumn; id: AnyColumn },
): SQL[] {
  const primary =
    filters.sort === 'score'
      ? filters.order === 'asc'
        ? asc(columns.score)
        : desc(columns.score)
      : filters.order === 'asc'
        ? asc(columns.publishedAt)
        : desc(columns.publishedAt)
  return [primary, desc(columns.id)]
}

/** Flatten junction rows (`{ genre: {...} }[]`) into `GenreDto[]`. */
export function genresOf(joined: { genre: { name: string; slug: string } }[] | undefined): GenreDto[] {
  return (joined ?? []).map((row) => ({ name: row.genre.name, slug: row.genre.slug }))
}
