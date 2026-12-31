/**
 * Page-level auth guards.
 *
 * The real gate is `src/middleware.ts` (JWT verify + DB status re-check).
 * These helpers are a second line of defence used in page frontmatter, where
 * Astro honours a returned `Response` as a redirect (a layout component
 * cannot return one).
 */

/** `/login?next=<encoded current path + search>` for the given URL. */
export function loginRedirectPath(url: URL): string {
  return `/login?next=${encodeURIComponent(url.pathname + url.search)}`
}
