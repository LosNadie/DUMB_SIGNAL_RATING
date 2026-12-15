'use client'

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { playfair } from '@/app/fonts'
import { CoverImage } from '@/components/catalog/cover-image'
import { isExternalImageUrl, resolveImageUrl } from '@/lib/images'

export interface CoverItem {
  id: number
  title: string
  /** Detail page — the card stays a real link so crawlers and ⌘-click still work. */
  href: string
  meta: string
  submeta?: string
  imageUrl: string | null | undefined
  score: number | string
  genres?: string[]
  /** Card-sized blurb, set in the column right of the plate. */
  excerpt?: string | null
  /** Track titles — albums carry them, posters do not. */
  tracks?: string[]
}

/** High-contrast display serif for latin, classical CJK serif for Chinese titles. */
const EDITORIAL_SERIF =
  'var(--font-display), "Songti SC", "Source Han Serif SC", "Noto Serif SC", "STSong", "SimSun", Georgia, serif'

function formatScore(score: number | string): string {
  const value = Number(score)
  return Number.isFinite(value) ? value.toFixed(1) : '—'
}

/** Excerpts arrive from the CMS as light HTML; the copy wants plain prose. */
function plainText(html: string | null | undefined): string {
  if (!html) return ''
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** How far the plate leans, in degrees, at the very corner of the artwork. */
const TILT_MAX = 6.5

/**
 * Immersive focus view for a single cover.
 *
 * The artwork floods the viewport as a blurred wallpaper, and the entry reads
 * like an opened record sleeve: the track list in the left margin, the plate
 * (loose, leaning with the cursor) a little left of centre, and the copy set in
 * the right margin — meta, title, score, genres, a taste of the note, and the
 * way in to the whole piece.
 */
export function CoverFocus({
  item,
  canNavigate,
  onPrev,
  onNext,
  onClose,
}: {
  item: CoverItem
  canNavigate: boolean
  onPrev: () => void
  onNext: () => void
  onClose: () => void
}) {
  const [shown, setShown] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0, dx: 0, dy: 0 })

  // Entrance: mount at rest, then ease in on the next frames so the transition runs
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setShown(true))
    })
    return () => window.cancelAnimationFrame(raf)
  }, [])

  // Freeze the page behind the full-screen backdrop
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const requestClose = useCallback(() => {
    setShown(false)
    window.setTimeout(onClose, 240)
  }, [onClose])

  // Esc closes, Left/Right step through the row
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'Escape') {
        requestClose()
      } else if (e.key === 'ArrowLeft' && canNavigate) {
        e.preventDefault()
        onPrev()
      } else if (e.key === 'ArrowRight' && canNavigate) {
        e.preventDefault()
        onNext()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canNavigate, onNext, onPrev, requestClose])

  // The plate leans towards the cursor anywhere on screen — the whole overlay is
  // the field, not just the strip of artwork. Viewport centre is upright; the
  // four corners of the screen are the full lean. Mouse only, and never when the
  // reader asked for reduced motion.
  useEffect(() => {
    if (!shown) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let pending: { x: number; y: number } | null = null

    const paint = () => {
      frame = 0
      if (!pending) return
      const { x, y } = pending
      pending = null
      setTilt({ x: -y * TILT_MAX, y: x * TILT_MAX, dx: x * 6, dy: y * 6 })
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pending = {
        x: Math.max(-1, Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2)),
      }
      if (!frame) frame = window.requestAnimationFrame(paint)
    }

    // Pointer gone from the window, or the tab lost focus: let the plate settle
    const settle = () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
      pending = null
      setTilt({ x: 0, y: 0, dx: 0, dy: 0 })
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', settle)
    window.addEventListener('blur', settle)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', settle)
      window.removeEventListener('blur', settle)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [shown])

  const note = plainText(item.excerpt)
  const tracks = item.tracks ?? []

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={requestClose}
      className={`${playfair.variable} fixed inset-0 z-[70] overflow-y-auto overscroll-contain`}
    >
      {/* Cover wallpaper — the whole background is the artwork itself */}
      <div aria-hidden className="fixed inset-0 bg-[#05060a]">
        <Image
          src={resolveImageUrl(item.imageUrl)}
          alt=""
          fill
          sizes="100vw"
          unoptimized={isExternalImageUrl(resolveImageUrl(item.imageUrl))}
          className="scale-[1.28] object-cover blur-[44px] brightness-[0.96] saturate-[1.35]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05060a]/70 via-[#05060a]/30 to-[#05060a]/88" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,6,10,0.62),rgba(5,6,10,0.08)_34%,rgba(5,6,10,0.08)_64%,rgba(5,6,10,0.66))]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,transparent_26%,rgba(5,6,10,0.62)_100%)]" />
      </div>

      <button
        type="button"
        aria-label="关闭预览"
        onClick={(e) => {
          e.stopPropagation()
          requestClose()
        }}
        className="fixed right-4 top-4 z-20 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#05060a]/55 text-white/55 backdrop-blur-md transition-colors duration-200 hover:border-white/30 hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 sm:right-7 sm:top-7"
      >
        <X className="size-4" strokeWidth={1.5} />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative mx-auto flex min-h-svh w-full max-w-[1240px] items-center px-6 pb-32 pt-20 sm:px-10 lg:pb-24 lg:pt-24"
      >
        <div
          className="grid w-full items-center justify-center gap-y-10 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:grid-cols-[140px_auto_360px] lg:gap-x-10 xl:grid-cols-[180px_auto_420px] xl:gap-x-14"
          style={{
            opacity: shown ? 1 : 0,
            transform: shown ? 'translateY(0)' : 'translateY(16px)',
          }}
        >
          {/* Left margin — the sleeve's back cover: what is actually on it */}
          <div className="order-3 min-w-0 lg:order-1 lg:justify-self-end">
            {tracks.length > 0 && (
              <>
                <p className="flex items-baseline gap-2 text-[0.5rem] font-medium uppercase leading-none tracking-[0.26em] text-white/40">
                  TRACKS
                  <span className="tabular-nums text-white/20">
                    {String(tracks.length).padStart(2, '0')}
                  </span>
                </p>
                <ol className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2.5 md:grid-cols-1 md:gap-x-0">
                  {tracks.map((track, index) => (
                    <li
                      key={`${index}-${track}`}
                      className="flex min-w-0 items-baseline gap-3 text-[0.6875rem] leading-[1.5]"
                    >
                      <span className="w-3.5 shrink-0 text-right text-[0.5625rem] tabular-nums tracking-[0.04em] text-white/28">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate text-white/66">{track}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>

          {/* The plate — bare artwork, hairline edge, leaning with the cursor */}
          <figure
            className="order-1 mx-auto w-fit shrink-0 lg:order-2"
            style={{ perspective: '1200px' }}
          >
            <div
              className="relative aspect-[3/4] h-[min(46svh,420px)] overflow-hidden rounded-[5px] bg-[#0b0c10] shadow-[0_50px_120px_-42px_rgba(0,0,0,0.96)] transition-transform duration-[420ms] ease-out will-change-transform sm:h-[min(54svh,480px)]"
              style={{
                transform: `translate3d(${tilt.dx}px, ${tilt.dy}px, 0) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.015)`,
                transformStyle: 'preserve-3d',
              }}
            >
              <CoverImage
                src={item.imageUrl}
                title={item.title}
                sizes="(max-width: 640px) 78vw, 420px"
                priority
                className="object-cover"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/12"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.10),transparent_38%,transparent_66%,rgba(0,0,0,0.22))]"
              />
            </div>
          </figure>

          {/* Right margin — a taste of the note, and the way in to the rest */}
          <div className="order-2 min-w-0 lg:order-3">
            <p className="text-[0.5625rem] font-medium uppercase leading-none tracking-[0.28em] text-white/42">
              {item.meta}
              {item.submeta ? <span className="text-white/26"> · {item.submeta}</span> : null}
            </p>

            <h2
              style={{ fontFamily: EDITORIAL_SERIF }}
              className="mt-4 text-[1.6rem] font-normal leading-[1.26] tracking-[0.005em] text-[#f8f6f1] sm:text-[1.8rem]"
            >
              <a
                href={item.href}
                className="transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
              >
                {item.title}
              </a>
            </h2>

            <div className="mt-5 flex items-baseline gap-1.5">
              <span
                style={{ fontFamily: EDITORIAL_SERIF }}
                className="block text-[1.85rem] font-normal leading-none tabular-nums text-white/88"
              >
                {formatScore(item.score)}
              </span>
              <span className="ml-0.5 text-[0.5625rem] font-medium uppercase leading-none tracking-[0.16em] text-white/30">
                /10
              </span>
            </div>

            <div aria-hidden className="mt-5 h-px w-full bg-white/14" />

            {item.genres && item.genres.length > 0 && (
              <p className="mt-4 text-[0.5625rem] uppercase leading-relaxed tracking-[0.24em] text-white/44">
                {item.genres.slice(0, 3).join('  ·  ')}
              </p>
            )}

            {note ? (
              <p className="mt-5 line-clamp-5 text-[0.8125rem] leading-[1.95] tracking-[0.01em] text-white/62">
                {note}
              </p>
            ) : null}

            <a
              href={item.href}
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/16 px-4 py-1.5 text-[0.5625rem] font-medium uppercase tracking-[0.22em] text-white/56 transition-[color,border-color,background-color] duration-300 hover:border-white/36 hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              展开全文
              <ArrowUpRight aria-hidden className="size-3" strokeWidth={1.6} />
            </a>
          </div>
        </div>
      </div>

      {/* On narrow screens the pair sits at the foot of the page: fade the copy
          out underneath it instead of letting the buttons sit on the words */}
      {canNavigate && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05060a]/95 via-[#05060a]/58 to-transparent lg:hidden"
        />
      )}

      {/* Step controls — pinned to the far edges of the screen, mid-height */}
      {canNavigate && (
        <>
          <button
            type="button"
            aria-label="上一张"
            onClick={(event) => {
              event.stopPropagation()
              onPrev()
            }}
            className="fixed bottom-7 left-5 z-20 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/10 text-white/55 transition-[color,background-color,translate] duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 sm:bottom-auto sm:left-5 sm:top-1/2 sm:size-12 sm:-translate-y-1/2 sm:border-transparent sm:text-white/45 sm:hover:-translate-x-0.5 sm:hover:bg-white/8 sm:hover:text-white md:left-9"
          >
            <ChevronLeft className="size-[22px]" strokeWidth={1.25} />
          </button>
          <button
            type="button"
            aria-label="下一张"
            onClick={(event) => {
              event.stopPropagation()
              onNext()
            }}
            className="fixed bottom-7 right-5 z-20 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/10 text-white/55 transition-[color,background-color,translate] duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 sm:bottom-auto sm:right-5 sm:top-1/2 sm:size-12 sm:-translate-y-1/2 sm:border-transparent sm:text-white/45 sm:hover:translate-x-0.5 sm:hover:bg-white/8 sm:hover:text-white md:right-9"
          >
            <ChevronRight className="size-[22px]" strokeWidth={1.25} />
          </button>
        </>
      )}
    </div>,
    document.body,
  )
}
