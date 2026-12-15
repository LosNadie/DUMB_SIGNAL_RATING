'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { playfair } from '@/app/fonts'
import { CircularCarousel, type CarouselItem } from '@/components/catalog/circular-carousel'
import { CoverFocus, type CoverItem } from '@/components/catalog/cover-focus'
import { resolveImageUrl } from '@/lib/images'

export type CollectionKey = 'music' | 'anime' | 'movie'

export interface Collection {
  key: CollectionKey
  index: string
  label: string
  hint: string
  /** Card width divided by height — square for album art, portrait for posters. */
  ratio: number
  items: CoverItem[]
}

/** Height reserved under the ring for the caption band. */
const CAPTION_SPACE = 104

/** How many plates the ring carries at a given viewport width. */
const BUCKETS = [
  { min: 1280, count: 14 },
  { min: 1024, count: 12 },
  { min: 768, count: 10 },
  { min: 640, count: 8 },
  { min: 0, count: 6 },
] as const

/** Silhouette width of a ring, in multiples of one plate's width. */
const RING_SPREAD: Record<number, number> = { 14: 4.1, 12: 3.6, 10: 3.0, 8: 2.4, 6: 1.9 }

/** Vertical silhouette of the cylinder, in multiples of one plate's height. */
const RING_DEPTH = 1.22

interface Plan {
  count: number
  cardW: number
  box: number
}

const EMPTY: Collection = {
  key: 'music',
  index: '01',
  label: 'MUSIC',
  hint: '',
  ratio: 1,
  items: [],
}

/**
 * Size the ring from the plate, not the box.
 *
 * A cylinder's silhouette is about 1.2 plate-heights tall and 4 plate-widths
 * wide, so the plate is solved from whichever constraint binds first — the
 * container's width or the share of the viewport we are willing to spend.
 */
function planRing(viewportW: number, viewportH: number, ratio: number): Plan {
  const count = BUCKETS.find((entry) => viewportW >= entry.min)?.count ?? 5
  const container = Math.min(1560, viewportW) - (viewportW >= 768 ? 64 : 40)
  const ceiling = viewportW >= 1280 ? 320 : 286
  const byWidth = (container * 0.94) / (RING_SPREAD[count] ?? 4)
  const byHeight = ((((viewportH * 0.66 - CAPTION_SPACE) * 0.92) / RING_DEPTH) * ratio) || 0
  const cardW = Math.round(Math.max(96, Math.min(ceiling, byWidth, byHeight)))
  const box = Math.round((cardW / ratio) * RING_DEPTH * 1.087) + CAPTION_SPACE
  return { count, cardW, box }
}

function formatScore(score: number | string): string | null {
  const value = Number(score)
  return Number.isFinite(value) ? value.toFixed(1) : null
}

/**
 * One ring for the whole archive.
 *
 * The three shelves collapse into a single circular stage; the buttons pinned
 * to the bottom of the screen swap which collection sits on it, and a plate
 * clicked anywhere on the ring opens the full-screen focus view — where ← / →
 * still walk the *entire* collection, not just the ones on the ring.
 */
export function MySideStage({ collections }: { collections: Collection[] }) {
  const [themeKey, setThemeKey] = useState(collections[0]?.key ?? 'music')
  const [focusIndex, setFocusIndex] = useState<number | null>(null)

  const collection = collections.find((entry) => entry.key === themeKey) ?? collections[0] ?? EMPTY

  const [plan, setPlan] = useState<Plan>(() => planRing(1280, 820, collection.ratio))

  useEffect(() => {
    const sync = () => setPlan(planRing(window.innerWidth, window.innerHeight, collection.ratio))
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [collection.ratio])

  // Deep links keep working: /myside#anime lands on the anime ring.
  useEffect(() => {
    const sync = () => {
      const key = window.location.hash.replace('#', '')
      const match = collections.find((entry) => entry.key === key)
      if (match) {
        setThemeKey(match.key)
        setFocusIndex(null)
      }
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [collections])

  const selectTheme = useCallback((key: CollectionKey) => {
    setThemeKey(key)
    setFocusIndex(null)
    window.history.replaceState(null, '', `#${key}`)
  }, [])

  const ringItems: CarouselItem[] = useMemo(
    () =>
      collection.items.slice(0, plan.count).map((item) => ({
        src: resolveImageUrl(item.imageUrl),
        alt: `${item.title} — ${item.meta}`,
        title: item.title,
        subtitle: [item.meta, item.submeta, formatScore(item.score)].filter(Boolean).join(' · '),
      })),
    [collection.items, plan.count],
  )

  const focusedItem = focusIndex !== null ? collection.items[focusIndex] : null

  const stepFocus = useCallback(
    (delta: number) => {
      setFocusIndex((current) => {
        if (current === null) return current
        const total = collection.items.length
        return (current + delta + total) % total
      })
    },
    [collection.items.length],
  )

  if (ringItems.length === 0) return null

  return (
    <section className={`${playfair.variable} flex min-h-0 flex-1 flex-col`}>
      <div className="flex flex-1 items-center justify-center">
        <div
          className="relative w-full transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ height: plan.box }}
        >
          <CircularCarousel
            key={collection.key}
            items={ringItems}
            className="signal-ring"
            preset="cylinder"
            intro="rise"
            cardWidth={plan.cardW}
            aspectRatio={collection.ratio}
            gap={plan.cardW > 190 ? 26 : 18}
            speed={9}
            autoplay={focusedItem ? 'off' : 'drift'}
            fadeColor="#090a0d"
            depthFade={0.62}
            innerShade={0.55}
            cornerRadius={4}
            backfaces={false}
            captions
            captionSpace={CAPTION_SPACE}
            ariaLabel={`${collection.label} 封面`}
            onItemClick={(_, index) => setFocusIndex(index)}
          />
        </div>
      </div>

      {/* Theme switch — one ring, three collections, pinned to the foot of the screen */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {collections.map((entry) => {
          const active = entry.key === collection.key
          return (
            <button
              key={entry.key}
              type="button"
              onClick={() => selectTheme(entry.key)}
              aria-pressed={active}
              className={`group inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-[0.5625rem] font-medium uppercase tracking-[0.18em] transition-[color,background-color,border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50 sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-[0.625rem] sm:tracking-[0.26em] ${
                active
                  ? 'border-white/22 bg-white/8 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-md'
                  : 'border-white/8 text-white/38 hover:border-white/16 hover:text-white/72'
              }`}
            >
              <span
                className={`text-[0.5rem] tabular-nums tracking-[0.18em] transition-colors duration-300 ${
                  active ? 'text-white/45' : 'text-white/22'
                }`}
              >
                {entry.index}
              </span>
              <span>{entry.label}</span>
              <span
                className={`hidden text-[0.5rem] tabular-nums tracking-[0.14em] transition-colors duration-300 sm:inline ${
                  active ? 'text-white/40' : 'text-white/18'
                }`}
              >
                {String(entry.items.length).padStart(2, '0')}
              </span>
            </button>
          )
        })}
      </div>

      {/* Every entry keeps a real, crawlable link back to its detail page */}
      <nav aria-label="全部条目" className="sr-only">
        {collections.map((entry) => (
          <div key={entry.key}>
            <h2>{entry.label}</h2>
            <ul>
              {entry.items.map((item) => (
                <li key={item.id}>
                  <a href={item.href}>
                    {item.title} — {item.meta}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {focusedItem && (
        <CoverFocus
          item={focusedItem}
          canNavigate={collection.items.length > 1}
          onPrev={() => stepFocus(-1)}
          onNext={() => stepFocus(1)}
          onClose={() => setFocusIndex(null)}
        />
      )}
    </section>
  )
}
