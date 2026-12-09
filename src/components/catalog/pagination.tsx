import Link from 'next/link'

import { buildListQuery, type ListFilters } from '@/lib/search-params'

export function CatalogPagination({
  basePath,
  filters,
  page,
  pageCount,
}: {
  basePath: string
  filters: ListFilters
  page: number
  pageCount: number
}) {
  if (pageCount <= 1) return null

  const href = (target: number) => buildListQuery({ ...filters, page: target }, basePath)

  const pages = buildPageWindow(page, pageCount)

  return (
    <nav aria-label="分页" className="mt-14 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          rel="prev"
          className="rounded-full border border-signal-border bg-signal-panel-soft px-4 py-2 text-xs font-medium text-signal-ink transition-colors hover:border-signal-ink hover:bg-signal-ink hover:text-[#fbf9f5]"
        >
          上一页
        </Link>
      ) : (
        <span className="rounded-full border border-signal-border/60 px-4 py-2 text-xs text-signal-dim/50">
          上一页
        </span>
      )}

      {pages.map((entry, index) =>
        entry === null ? (
          <span key={`gap-${index}`} className="px-2 text-signal-dim">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={href(entry)}
            aria-current={entry === page ? 'page' : undefined}
            className={
              entry === page
                ? 'inline-flex size-9 items-center justify-center rounded-full bg-signal-ink font-display text-xs text-[#fbf9f5]'
                : 'inline-flex size-9 items-center justify-center rounded-full text-xs text-signal-muted transition-colors hover:bg-signal-panel hover:text-signal-ink'
            }
          >
            {entry}
          </Link>
        ),
      )}

      {page < pageCount ? (
        <Link
          href={href(page + 1)}
          rel="next"
          className="rounded-full border border-signal-border bg-signal-panel-soft px-4 py-2 text-xs font-medium text-signal-ink transition-colors hover:border-signal-ink hover:bg-signal-ink hover:text-[#fbf9f5]"
        >
          下一页
        </Link>
      ) : (
        <span className="rounded-full border border-signal-border/60 px-4 py-2 text-xs text-signal-dim/50">
          下一页
        </span>
      )}
    </nav>
  )
}

/** 1 … 4 5 [6] 7 8 … 20 */
function buildPageWindow(page: number, pageCount: number): (number | null)[] {
  const window = new Set<number>([1, pageCount, page - 1, page, page + 1])
  const sorted = [...window].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b)

  const result: (number | null)[] = []
  let previous = 0
  for (const value of sorted) {
    if (previous && value - previous > 1) result.push(null)
    result.push(value)
    previous = value
  }
  return result
}
