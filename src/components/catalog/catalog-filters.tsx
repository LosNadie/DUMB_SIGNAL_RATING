import Link from 'next/link'

import { cn } from '@/components/ui/cn'
import type { ListFilters } from '@/lib/search-params'
import { buildListQuery } from '@/lib/search-params'

export interface FilterOption {
  label: string
  value: string
}

export interface CatalogFiltersProps {
  basePath: string
  filters: ListFilters
  genres: FilterOption[]
  sortLabel: string
  genreLabel: string
  searchPlaceholder: string
  /** Optional extra select (anime year, movie region). */
  extra?: {
    label: string
    name: 'year' | 'region'
    options: FilterOption[]
    placeholder: string
  }
  total: number
}

export function CatalogFilters({
  basePath,
  filters,
  genres,
  sortLabel,
  genreLabel,
  searchPlaceholder,
  extra,
  total,
}: CatalogFiltersProps) {
  const sortLinks = [
    { key: 'date-desc', label: '最新', sort: 'date', order: 'desc' },
    { key: 'score-desc', label: '评分高', sort: 'score', order: 'desc' },
    { key: 'date-asc', label: '最早', sort: 'date', order: 'asc' },
    { key: 'score-asc', label: '评分低', sort: 'score', order: 'asc' },
  ] as const

  return (
    <div className="rounded-2xl border border-signal-border bg-signal-panel-soft p-4">
      <form
        method="get"
        action={basePath}
        className="flex flex-col gap-3 md:flex-row md:items-center"
      >
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor="catalog-q">
            搜索
          </label>
          <input
            id="catalog-q"
            name="q"
            defaultValue={filters.q}
            placeholder={searchPlaceholder}
            className="h-10 min-w-[12rem] flex-1 rounded-xl border border-signal-border bg-signal-bg/65 px-3.5 text-sm text-signal-ink placeholder:text-signal-dim focus:border-signal-ink focus:bg-white focus:outline-none md:max-w-xs"
          />

          <label className="sr-only" htmlFor="catalog-genre">
            {genreLabel}
          </label>
          <select
            id="catalog-genre"
            name="genre"
            defaultValue={filters.genre}
            className="h-10 rounded-xl border border-signal-border bg-signal-bg/65 px-3 text-sm text-signal-ink focus:border-signal-ink focus:bg-white focus:outline-none"
          >
            <option value="">{genreLabel}</option>
            {genres.map((genre) => (
              <option key={genre.value} value={genre.value}>
                {genre.label}
              </option>
            ))}
          </select>

          {extra && (
            <>
              <label className="sr-only" htmlFor={`catalog-${extra.name}`}>
                {extra.label}
              </label>
              <select
                id={`catalog-${extra.name}`}
                name={extra.name}
                defaultValue={filters[extra.name]}
                className="h-10 rounded-xl border border-signal-border bg-signal-bg/65 px-3 text-sm text-signal-ink focus:border-signal-ink focus:bg-white focus:outline-none"
              >
                <option value="">{extra.placeholder}</option>
                {extra.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </>
          )}

          <input type="hidden" name="sort" value={filters.sort} />
          <input type="hidden" name="order" value={filters.order} />

          <button
            type="submit"
            className="h-10 cursor-pointer rounded-xl bg-signal-ink px-5 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf9f5] transition-colors hover:bg-[#2b2926]"
          >
            筛选
          </button>

          {(filters.q || filters.genre || filters.year || filters.region) && (
            <Link
              href={basePath}
              className="rounded-xl px-3 py-2 text-xs font-medium text-signal-muted transition-colors hover:bg-signal-panel hover:text-signal-ink"
            >
              重置
            </Link>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 md:justify-end">
          <span className="hidden text-xs tabular-nums text-signal-dim sm:inline">
            {total} 条
          </span>
          <div className="flex items-center gap-1 rounded-xl bg-signal-bg p-1" aria-label={sortLabel}>
            {sortLinks.map((link) => {
              const active = filters.sort === link.sort && filters.order === link.order
              return (
                <Link
                  key={link.key}
                  href={buildListQuery(
                    { ...filters, sort: link.sort, order: link.order, page: 1 },
                    basePath,
                  )}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                    active
                      ? 'bg-signal-ink text-[#fbf9f5]'
                      : 'text-signal-muted hover:text-signal-ink',
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
        </div>
      </form>
    </div>
  )
}
