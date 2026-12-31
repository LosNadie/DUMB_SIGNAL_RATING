'use client'

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { resolveImageUrl } from '@/lib/images'

export interface DeckCardItem {
  id: number
  href: string
  title: string
  meta: string
  submeta?: string
  excerpt?: string | null
  imageUrl: string | null | undefined
  score: number | string
  genres?: string[]
}

function formatScore(score: number | string): string {
  const value = Number(score)
  return Number.isFinite(value) ? value.toFixed(1) : '—'
}

/**
 * CollectUI / neithernor.studio-inspired interactive arced card fan:
 * - Resting state: cards spread in a gentle curved fan on a subtle dark grid canvas
 * - Hover: card lifts smoothly out of the arc while neighbors part softly
 * - Click: background deck blurs with depth-of-field while the selected card
 *   elevates upright into foreground focus with a 3D flip, revealing the
 *   two-zone editorial card (upper metadata + excerpt + link, lower half-bleed art)
 *
 * Mobile: `touch-action: pan-y` keeps vertical page scrolling native; a swipe
 * only steps the deck when it is clearly horizontal (`|dx| > 42` and
 * `|dx| > |dy| * 1.2`). Narrow viewports tighten the fan spacing and card
 * width so the arc is not clipped.
 */
export function LiquidCardDeck({
  items,
  ctaLabel = '进入详情',
}: {
  items: DeckCardItem[]
  ctaLabel?: string
}) {
  // Center index of the visible 5-card fan window
  const [centerIndex, setCenterIndex] = useState(() =>
    items.length >= 5 ? 2 : Math.floor(items.length / 2),
  )
  const [hoveredId, setHoveredId] = useState<number | null>(null)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [flipped, setFlipped] = useState(false)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const [viewportWidth, setViewportWidth] = useState(0)

  // Reset cleanly when filters change the item list
  useEffect(() => {
    setCenterIndex(items.length >= 5 ? 2 : Math.floor(items.length / 2))
    setActiveId(null)
    setFlipped(false)
    setHoveredId(null)
  }, [items])

  // Track viewport width so the fan geometry can tighten on phones.
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth)
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const isCompact = viewportWidth > 0 && viewportWidth < 640

  const activeIndex = activeId !== null ? items.findIndex((i) => i.id === activeId) : -1
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null

  const openCard = useCallback((id: number, idx: number) => {
    setCenterIndex(idx)
    setActiveId(id)
    setFlipped(false)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setFlipped(true)
      })
    })
  }, [])

  const closeCard = useCallback(() => {
    setFlipped(false)
    window.setTimeout(() => {
      setActiveId(null)
    }, 240)
  }, [])

  const stepDeck = useCallback(
    (delta: number) => {
      if (items.length <= 1) return
      const nextIdx = (centerIndex + delta + items.length) % items.length
      setCenterIndex(nextIdx)
      if (activeId !== null) {
        setActiveId(items[nextIdx].id)
      }
    },
    [activeId, centerIndex, items],
  )

  // Keyboard navigation (Esc closes, Left/Right cycles deck or active card)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'Escape' && activeId !== null) {
        closeCard()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepDeck(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepDeck(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeId, closeCard, stepDeck])

  // Compute signed shortest offset around centerIndex so the fan loops seamlessly
  const getRelativeOffset = (index: number) => {
    const n = items.length
    if (n <= 5) {
      return index - Math.floor((n - 1) / 2)
    }
    let diff = index - centerIndex
    if (diff > n / 2) diff -= n
    if (diff < -n / 2) diff += n
    return diff
  }

  const canNavigate = items.length > 1

  return (
    <div className="relative mt-6">
      {/* Subtle square-grid stage inspired by the CollectUI reference, in obsidian liquid-glass */}
      <div
        onTouchStart={(e) => {
          if (activeId !== null) return
          const touch = e.touches[0]
          touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null
        }}
        onTouchCancel={() => {
          touchStartRef.current = null
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current
          touchStartRef.current = null
          if (!start || activeId !== null) return
          const touch = e.changedTouches[0]
          const endX = touch?.clientX ?? start.x
          const endY = touch?.clientY ?? start.y
          const dx = endX - start.x
          const dy = endY - start.y
          // Horizontal intent only — a vertical page scroll must never flip cards.
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            stepDeck(dx < 0 ? 1 : -1)
          }
        }}
        className="relative flex min-h-[540px] w-full flex-col items-center justify-center overflow-hidden rounded-[30px] border border-white/10 bg-[#0d0e12]/70 sm:min-h-[600px]"
        style={{
          touchAction: 'pan-y',
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.032) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.16), 0 30px 70px -30px rgba(0,0,0,0.95)',
        }}
      >
        {/* Top radial studio light wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 42%, rgba(218,228,248,0.07) 0%, rgba(11,12,16,0.55) 75%, rgba(9,10,13,0.88) 100%)',
          }}
        />

        {/* Arced Fan Stage — enters depth-of-field Gaussian blur when a card is focused */}
        <div
          className="relative z-10 flex h-[470px] w-full items-center justify-center transition-[filter,opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[520px]"
          style={{
            filter: activeItem ? 'blur(14px) brightness(0.68)' : 'none',
            transform: activeItem ? 'scale(0.96)' : 'scale(1)',
            pointerEvents: activeItem ? 'none' : 'auto',
          }}
        >
          {items.map((item, idx) => {
            const offset = getRelativeOffset(idx)
            const absOffset = Math.abs(offset)
            const visible = absOffset <= 2.5
            const isHovered = hoveredId === item.id
            const hoveredIndex = hoveredId !== null ? items.findIndex((x) => x.id === hoveredId) : -1
            const hoveredOffset = hoveredIndex >= 0 ? getRelativeOffset(hoveredIndex) : null

            // Part neighboring cards gently when one card is hovered
            let pushX = 0
            if (hoveredOffset !== null && hoveredId !== item.id && absOffset <= 2.5) {
              const dir = offset > hoveredOffset ? 1 : -1
              const dist = Math.abs(offset - hoveredOffset)
              if (dist <= 2.1) pushX = dir * ((isCompact ? 14 : 28) / dist)
            }

            // Graceful CollectUI arced fan geometry with clean breathing gaps between cards.
            // Phones get a tighter arc so the outer cards are not clipped off-canvas.
            const spacingX = isCompact ? 96 : 234
            const tx = offset * spacingX + pushX
            const ty = absOffset * absOffset * (isCompact ? 12 : 18) - (isHovered ? (isCompact ? 14 : 28) : 0)
            const rot = offset * (isCompact ? 5 : 6.4) * (isHovered ? 0.25 : 1)
            const scale = isHovered ? 1.06 : Math.max(0.86, 1 - absOffset * 0.04)
            const zIndex = isHovered ? 30 : 20 - Math.round(absOffset * 4)
            const opacity = visible ? (absOffset > 2 ? 0.25 : 1) : 0

            const coverSrc = resolveImageUrl(item.imageUrl)

            return (
              <article
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === item.id ? null : cur))}
                style={{
                  transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                  pointerEvents: visible ? 'auto' : 'none',
                }}
                className="absolute w-[156px] transition-[transform,opacity,box-shadow] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[214px]"
              >
                <button
                  type="button"
                  onClick={() => openCard(item.id, idx)}
                  aria-label={`${item.title} — ${item.meta}`}
                  className="liquid-glass-card group relative flex aspect-[3/4.25] w-full cursor-pointer flex-col overflow-hidden rounded-[22px] bg-[#13151b]/95 p-2.5 text-left transition-[border-color,box-shadow] duration-300 hover:border-white/35 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.48),0_32px_68px_-20px_rgba(0,0,0,0.96),0_0_38px_-14px_rgba(220,232,250,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  {/* Internal liquid refraction of artwork */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
                    <img
                      src={coverSrc}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 size-full scale-125 object-cover opacity-[0.14] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.24]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.11] via-transparent to-black/35" />
                    <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />
                  </div>

                  {/* Card artwork frame */}
                  <div className="relative z-10 flex-1 overflow-hidden rounded-[15px] border border-white/16 bg-[#0b0c10] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.9)]">
                    <img
                      src={coverSrc}
                      alt={item.title}
                      loading={absOffset <= 1 ? 'eager' : 'lazy'}
                      fetchPriority={absOffset <= 1 ? 'high' : undefined}
                      decoding="async"
                      className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* Minimal liquid-glass card footer */}
                  <div className="relative z-10 px-1.5 pb-1 pt-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="line-clamp-1 text-[0.8125rem] font-medium tracking-[-0.015em] text-[#f2f4f8] sm:text-[0.9375rem]">
                        {item.title}
                      </h3>
                      <span className="chrome-text shrink-0 text-[0.8125rem] font-semibold tabular-nums sm:text-[0.875rem]">
                        {formatScore(item.score)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[0.75rem] text-[#959ca9] sm:text-[0.8125rem]">
                      {item.meta}
                      {item.submeta ? <span className="text-[#69707d]"> · {item.submeta}</span> : null}
                    </p>
                  </div>
                </button>
              </article>
            )
          })}
        </div>

        {/* Minimal Left / Right Deck Navigation Arrows */}
        {canNavigate && !activeItem && (
          <>
            <button
              type="button"
              aria-label="上一张"
              onClick={() => stepDeck(-1)}
              className="chrome-control absolute left-4 top-1/2 z-30 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#cfd5e0] transition-[transform,border-color,color] duration-200 hover:scale-105 hover:border-white/40 hover:text-white sm:left-6 sm:size-11"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="下一张"
              onClick={() => stepDeck(1)}
              className="chrome-control absolute right-4 top-1/2 z-30 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#cfd5e0] transition-[transform,border-color,color] duration-200 hover:scale-105 hover:border-white/40 hover:text-white sm:right-6 sm:size-11"
            >
              <ChevronRight className="size-5" />
            </button>

            {/* Minimal dot pagination indicator along lower rim */}
            <div className="relative z-20 mb-5 flex max-w-[80%] flex-wrap items-center justify-center gap-2">
              {items.map((item, idx) => {
                const isCenter = idx === centerIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.title}
                    onClick={() => setCenterIndex(idx)}
                    className={`h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-300 ${
                      isCenter ? 'w-6 bg-white/90' : 'w-1.5 bg-white/25 hover:bg-white/55'
                    }`}
                  />
                )
              })}
            </div>
          </>
        )}

        {/* Foreground Focused Card Overlay (3D Flip + Two-Zone CollectUI Editorial Layout) */}
        {activeItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onClick={closeCard}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/28 p-5 transition-opacity duration-300"
          >
            {/* Side step arrows while focused */}
            {canNavigate && (
              <>
                <button
                  type="button"
                  aria-label="上一张"
                  onClick={(e) => {
                    e.stopPropagation()
                    stepDeck(-1)
                  }}
                  className="chrome-control absolute left-4 top-1/2 z-50 hidden size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#cfd5e0] transition-[transform,border-color,color] duration-200 hover:scale-105 hover:border-white/45 hover:text-white sm:inline-flex md:left-8"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="下一张"
                  onClick={(e) => {
                    e.stopPropagation()
                    stepDeck(1)
                  }}
                  className="chrome-control absolute right-4 top-1/2 z-50 hidden size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#cfd5e0] transition-[transform,border-color,color] duration-200 hover:scale-105 hover:border-white/45 hover:text-white sm:inline-flex md:right-8"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}

            {/* 3D Flip Stage */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[356px]"
              style={{ perspective: '1400px' }}
            >
              <div
                className="relative aspect-[3/4.25] w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: flipped ? 'rotateY(180deg) scale(1)' : 'rotateY(0deg) scale(0.86)',
                }}
              >
                {/* Front Face (during flip entrance) */}
                <div
                  className="liquid-glass-card absolute inset-0 overflow-hidden rounded-[26px] p-3"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[18px] border border-white/15">
                    <img
                      src={resolveImageUrl(activeItem.imageUrl)}
                      alt={activeItem.title}
                      decoding="async"
                      className="absolute inset-0 size-full object-cover"
                    />
                  </div>
                </div>

                {/* Back Face (Focused Upright Card — exact CollectUI 2-zone split: upper editorial + lower half-bleed visual) */}
                <div
                  className="liquid-glass-popover absolute inset-0 flex flex-col overflow-hidden rounded-[26px]"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  {/* Top specular chrome hairline */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-8 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  />

                  {/* UPPER ZONE: Clean metadata + bold title + excerpt + action */}
                  <div className="relative z-10 flex flex-1 flex-col justify-between p-6 pb-5">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-[0.8125rem] text-[#959ca9]">
                          {activeItem.meta}
                          {activeItem.submeta ? (
                            <span className="text-[#69707d]"> · {activeItem.submeta}</span>
                          ) : null}
                        </p>
                        <button
                          type="button"
                          aria-label="关闭预览"
                          onClick={closeCard}
                          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/[0.05] text-[#a5acb9] transition-colors duration-150 hover:border-white/35 hover:bg-white/12 hover:text-white"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between gap-3">
                        <h2 className="chrome-text line-clamp-2 text-[1.625rem] font-semibold leading-[1.2] tracking-[-0.025em]">
                          {activeItem.title}
                        </h2>
                        <span className="chrome-text shrink-0 text-2xl font-semibold tabular-nums">
                          {formatScore(activeItem.score)}
                        </span>
                      </div>

                      {activeItem.excerpt && (
                        <p className="mt-3.5 line-clamp-3 text-[0.875rem] leading-[1.7] text-[#a8afbc]">
                          {activeItem.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      {activeItem.genres && activeItem.genres.length > 0 ? (
                        <span className="truncate text-[0.8125rem] text-[#737a87]">
                          {activeItem.genres.slice(0, 3).join(' / ')}
                        </span>
                      ) : (
                        <span />
                      )}

                      <a
                        href={activeItem.href}
                        className="chrome-button-solid inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[0.8125rem] font-medium transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-105"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* LOWER ZONE: Flush half-bleed cover visual (echoing the CollectUI lower band!) */}
                  <a
                    href={activeItem.href}
                    className="group relative h-[42%] w-full shrink-0 overflow-hidden border-t border-white/12 bg-[#0b0c10]"
                  >
                    <img
                      src={resolveImageUrl(activeItem.imageUrl)}
                      alt={activeItem.title}
                      decoding="async"
                      className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/15" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
