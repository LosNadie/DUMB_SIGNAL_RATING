'use client'

import { Check, ChevronDown, RotateCcw, Search, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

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
  extra?: {
    label: string
    name: 'year' | 'region'
    options: FilterOption[]
    placeholder: string
  }
  total: number
}

function LiquidSelect({
  id,
  label,
  placeholder,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  placeholder: string
  value: string
  options: FilterOption[]
  onChange: (next: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const selected = options.find((opt) => opt.value === value)
  const isActive = Boolean(value)

  return (
    <div ref={ref} className="relative">
      <button
        id={id}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.875rem] font-medium transition-[background-color,border-color,color] duration-200',
          isActive
            ? 'border-white/30 bg-white/[0.11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
            : 'border-white/10 bg-white/[0.03] text-[#c4cad5] hover:border-white/24 hover:bg-white/[0.07] hover:text-white',
        )}
      >
        <span className="max-w-[7.5rem] truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className={cn(
            'size-3.5 shrink-0 text-[#868d9b] transition-transform duration-200',
            open && 'rotate-180 text-white',
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="liquid-glass-popover absolute left-0 top-[calc(100%+10px)] z-50 max-h-72 min-w-[11.5rem] overflow-y-auto rounded-2xl p-1.5"
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => {
              setOpen(false)
              onChange('')
            }}
            className={cn(
              'flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-[0.875rem] transition-colors duration-150',
              !value
                ? 'bg-white/[0.12] font-medium text-white'
                : 'text-[#a3aab7] hover:bg-white/[0.06] hover:text-white',
            )}
          >
            <span>{placeholder}</span>
            {!value && <Check className="size-3.5 shrink-0 text-white" />}
          </button>

          {options.map((opt) => {
            const active = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setOpen(false)
                  onChange(opt.value)
                }}
                className={cn(
                  'mt-0.5 flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-[0.875rem] transition-colors duration-150',
                  active
                    ? 'bg-white/[0.12] font-medium text-white'
                    : 'text-[#a3aab7] hover:bg-white/[0.06] hover:text-white',
                )}
              >
                <span className="truncate">{opt.label}</span>
                {active && <Check className="size-3.5 shrink-0 text-white" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function CatalogFilters({
  basePath,
  filters,
  genres,
  sortLabel,
  genreLabel,
  searchPlaceholder,
  extra,
}: CatalogFiltersProps) {
  const router = useRouter()
  const [query, setQuery] = useState(filters.q)

  useEffect(() => {
    setQuery(filters.q)
  }, [filters.q])

  const sortLinks = [
    { key: 'date-desc', label: '最新', sort: 'date', order: 'desc' },
    { key: 'score-desc', label: '高分', sort: 'score', order: 'desc' },
    { key: 'date-asc', label: '最早', sort: 'date', order: 'asc' },
    { key: 'score-asc', label: '低分', sort: 'score', order: 'asc' },
  ] as const

  const hasFilter = Boolean(filters.q || filters.genre || filters.year || filters.region)

  const navigateWith = (patch: Partial<ListFilters>) => {
    const nextUrl = buildListQuery({ ...filters, ...patch, page: 1 }, basePath)
    router.push(nextUrl)
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigateWith({ q: query.trim() })
  }

  return (
    <div className="relative z-30 rounded-2xl p-2.5 sm:rounded-full sm:p-2">
      {/* Separate backdrop-blur layer so child LiquidSelect popovers blur page content cleanly */}
      <div
        aria-hidden
        className="liquid-glass pointer-events-none absolute inset-0 rounded-2xl sm:rounded-full"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {/* Seamless integrated liquid-glass search bar */}
          <div className="relative min-w-[13rem] flex-1 lg:max-w-[20rem]">
            <label className="sr-only" htmlFor="catalog-q">
              搜索
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#7c8391]"
            />
            <input
              id="catalog-q"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-full border border-white/10 bg-white/[0.03] pl-10 pr-9 text-[0.875rem] text-[#f2f4f8] placeholder:text-[#767d8b] transition-[border-color,background-color] duration-200 focus:border-white/30 focus:bg-white/[0.06] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="清除搜索"
                onClick={() => {
                  setQuery('')
                  if (filters.q) navigateWith({ q: '' })
                }}
                className="absolute right-2.5 top-1/2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#868d9b] transition-colors duration-150 hover:bg-white/10 hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <LiquidSelect
            id="catalog-genre"
            label={genreLabel}
            placeholder={genreLabel}
            value={filters.genre}
            options={genres}
            onChange={(value) => navigateWith({ genre: value })}
          />

          {extra && (
            <LiquidSelect
              id={`catalog-${extra.name}`}
              label={extra.label}
              placeholder={extra.placeholder}
              value={filters[extra.name] ?? ''}
              options={extra.options}
              onChange={(value) => navigateWith({ [extra.name]: value })}
            />
          )}

          {hasFilter && (
            <Link
              href={basePath}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.8125rem] text-[#969dab] transition-colors duration-200 hover:bg-white/[0.06] hover:text-white"
            >
              <RotateCcw className="size-3.5" />
              <span>重置</span>
            </Link>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2.5 lg:justify-end lg:border-l lg:border-t-0 lg:pl-3 lg:pt-0">
          <div
            role="group"
            aria-label={sortLabel}
            className="inline-flex w-full items-center justify-between rounded-full border border-white/10 bg-black/25 p-1 lg:w-auto"
          >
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
                    'flex-1 rounded-full px-3.5 py-1.5 text-center text-[0.8125rem] font-medium transition-[background,color,box-shadow] duration-200 lg:flex-none',
                    active ? 'chrome-button-solid' : 'text-[#969dab] hover:text-white',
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
