'use client'

import { Search, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { cn } from '@/components/ui/cn'
import type { SearchType } from '@/lib/data/search'

const TYPES: { value: SearchType; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'music', label: 'MUSIC' },
  { value: 'anime', label: 'ANIME' },
  { value: 'movie', label: 'MOVIE' },
]

export function SearchBar({
  initialQuery,
  initialType,
}: {
  initialQuery: string
  initialType: SearchType
}) {
  const router = useRouter()
  const [query, setQuery] = useState(initialQuery)
  const [type, setType] = useState<SearchType>(initialType)

  useEffect(() => {
    setQuery(initialQuery)
    setType(initialType)
  }, [initialQuery, initialType])

  const go = (nextQ: string, nextType: SearchType) => {
    const params = new URLSearchParams()
    if (nextQ.trim()) params.set('q', nextQ.trim())
    if (nextType !== 'all') params.set('type', nextType)
    const qs = params.toString()
    router.push(qs ? `/search?${qs}` : '/search')
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        go(query, type)
      }}
      className="liquid-glass mt-7 rounded-2xl p-2.5 sm:rounded-full sm:p-2"
    >
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor="search-q" className="sr-only">
            搜索关键词
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#7c8391]"
          />
          <input
            id="search-q"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            placeholder="艺人、专辑、番剧、导演、演员…"
            className="h-11 w-full rounded-full border border-white/10 bg-white/[0.03] pl-11 pr-10 text-[0.9375rem] text-[#f2f4f8] placeholder:text-[#767d8b] transition-[border-color,background-color] duration-200 focus:border-white/30 focus:bg-white/[0.06] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="清除搜索"
              onClick={() => {
                setQuery('')
                go('', type)
              }}
              className="absolute right-3 top-1/2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#868d9b] transition-colors duration-150 hover:bg-white/10 hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="检索范围"
          className="inline-flex items-center justify-between rounded-full border border-white/10 bg-black/25 p-1 md:justify-start"
        >
          {TYPES.map((item) => {
            const active = type === item.value
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setType(item.value)
                  if (query.trim()) go(query, item.value)
                }}
                className={cn(
                  'flex-1 cursor-pointer rounded-full px-4 py-1.5 text-[0.8125rem] font-medium tracking-[0.14em] transition-[background,color] duration-200 md:flex-none',
                  active ? 'chrome-button-solid' : 'text-[#969dab] hover:text-white',
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>
    </form>
  )
}
