/**
 * Astro <-> existing query-string helpers bridge.
 *
 * `src/lib/search-params.ts` and `src/lib/data/search.ts` were written against
 * Next.js' `Record<string, string | string[] | undefined>` shape. Astro hands
 * pages a `URLSearchParams`, so this converts one into the other (repeated
 * keys become arrays, single keys stay strings).
 */

import type { RawSearchParams } from '@/lib/search-params'

export function searchParamsToRecord(params: URLSearchParams): RawSearchParams {
  const record: RawSearchParams = {}
  const seen = new Set<string>()
  for (const key of params.keys()) {
    if (seen.has(key)) continue
    seen.add(key)
    const all = params.getAll(key)
    record[key] = all.length > 1 ? all : (all[0] ?? '')
  }
  return record
}

/** `decodeURIComponent` that never throws on already-decoded (or malformed) input. */
export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Normalise any date-like value (Drizzle `Date`, JSON string, null) into a
 * real `Date`, or `null` when it is missing/invalid.
 */
export function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Date-like -> `YYYY-MM-DD` for `<input type="date">`, or `''`. */
export function toDateInputValue(value: Date | string | null | undefined): string {
  const date = toDate(value)
  return date ? date.toISOString().slice(0, 10) : ''
}

/** Date-like -> ISO string (or `null`) for `ContentForm` values. */
export function toIsoString(value: Date | string | null | undefined): string | null {
  const date = toDate(value)
  return date ? date.toISOString() : null
}
