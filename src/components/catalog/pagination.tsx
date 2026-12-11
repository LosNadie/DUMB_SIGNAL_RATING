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
    <nav aria-label="分页" className="mt-14 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          rel="prev"
          className="chrome-control rounded-full px-4 py-2 text-[0.875rem] font-medium text-[#dde1e8] transition-[border-color,color] duration-200 hover:border-white/40 hover:text-white"
        >
          上一页
        </Link>
      ) : (
        <span className="rounded-full border border-white/8 px-4 py-2 text-[0.875rem] text-[#5e636d]">
          上一页
        </span>
      )}

      {pages.map((entry, index) =>
        entry === null ? (
          <span key={`gap-${index}`} className="px-2 text-[#767c88]">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={href(entry)}
            aria-current={entry === page ? 'page' : undefined}
            className={
              entry === page
                ? 'chrome-button-solid inline-flex size-9 items-center justify-center rounded-full font-display text-[0.875rem] tabular-nums'
                : 'inline-flex size-9 items-center justify-center rounded-full text-[0.875rem] tabular-nums text-[#9ca2ae] transition-[background-color,color] duration-200 hover:bg-white/[0.08] hover:text-white'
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
          className="chrome-control rounded-full px-4 py-2 text-[0.875rem] font-medium text-[#dde1e8] transition-[border-color,color] duration-200 hover:border-white/40 hover:text-white"
        >
          下一页
        </Link>
      ) : (
        <span className="rounded-full border border-white/8 px-4 py-2 text-[0.875rem] text-[#5e636d]">
          下一页
        </span>
      )}
    </nav>
  )
}

function buildPageWindow(page: number, pageCount: number): (number | null)[] {
  const window = new Set<number>([1, pageCount, page - 1, page, page + 1])
  const sorted = [...window]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b)

  const result: (number | null)[] = []
  let previous = 0
  for (const value of sorted) {
    if (previous && value - previous > 1) result.push(null)
    result.push(value)
    previous = value
  }
  return result
}
