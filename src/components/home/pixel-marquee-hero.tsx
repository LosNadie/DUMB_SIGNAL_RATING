'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { FeaturedCategory, FeaturedContent } from '@/lib/data/home'
import { resolveImageUrl } from '@/lib/images'

const BG_COLOR = '#f5f3ee'
const BASE_SPEED = 62 // px per second — unhurried, gallery pace
const CARD_GAP = 22
const CARD_RADIUS = 16

const CATEGORY_META: Record<
  FeaturedCategory,
  { label: string; dotClass: string; placeholder: string }
> = {
  MUSIC: { label: 'MUSIC', dotClass: 'bg-accent-terracotta', placeholder: '#e5ddd2' },
  ANIME: { label: 'ANIME', dotClass: 'bg-accent-slate', placeholder: '#dce0e6' },
  MOVIE: { label: 'MOVIE', dotClass: 'bg-accent-pine', placeholder: '#dbe2dd' },
}

/** Deterministic fast hash in [0, 1) for stable pixel-block dissolve patterns. */
function tileHash(seed: number, col: number, row: number): number {
  let n =
    Math.imul(seed + 17, 374761393) +
    Math.imul(col + 31, 668265263) +
    Math.imul(row + 53, 2147483647)
  n = (n ^ (n >>> 13)) >>> 0
  n = Math.imul(n, 1274126177) >>> 0
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function computeCoverCrop(img: HTMLImageElement, targetW: number, targetH: number) {
  const iw = img.naturalWidth || 1
  const ih = img.naturalHeight || 1
  const imgRatio = iw / ih
  const boxRatio = targetW / targetH
  if (imgRatio > boxRatio) {
    const sw = ih * boxRatio
    return { sx: (iw - sw) / 2, sy: 0, sw, sh: ih }
  }
  const sh = iw / boxRatio
  return { sx: 0, sy: (ih - sh) / 2, sw: iw, sh }
}

interface HoveredCard {
  item: FeaturedContent
  centerX: number
}

export function PixelMarqueeHero({ items }: { items: FeaturedContent[] }) {
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hovered, setHovered] = useState<HoveredCard | null>(null)

  const trackItems = useMemo(() => {
    if (items.length === 0) return []
    const repeated: FeaturedContent[] = []
    const minCount = 10
    while (repeated.length < minCount) {
      repeated.push(...items)
    }
    return repeated
  }, [items])

  const stateRef = useRef({
    offset: 0,
    velocity: BASE_SPEED,
    targetVelocity: BASE_SPEED,
    isHovered: false,
    pointerX: -1,
    pointerY: -1,
    inView: true,
    reducedMotion: false,
    cardW: 248,
    cardH: 248,
    cardY: 20,
    width: 1200,
    height: 292,
    hoveredIndex: -1,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || trackItems.length === 0) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const st = stateRef.current
    st.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (st.reducedMotion) {
      st.velocity = 0
      st.targetVelocity = 0
    }

    const imageMap = new Map<string, HTMLImageElement>()
    const uniqueUrls = [...new Set(trackItems.map((item) => resolveImageUrl(item.imageUrl)))]
    for (const url of uniqueUrls) {
      const img = new Image()
      img.decoding = 'async'
      img.src = url
      imageMap.set(url, img)
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const width = Math.max(320, Math.round(rect.width))
      const isCompact = width < 640
      const height = isCompact ? 228 : 292
      const cardSize = isCompact ? 188 : 248
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      st.width = width
      st.height = height
      st.cardW = cardSize
      st.cardH = cardSize
      st.cardY = Math.round((height - cardSize) / 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const io = new IntersectionObserver(
      (entries) => {
        st.inView = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    io.observe(container)

    let rafId = 0
    let lastTime = performance.now()

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame)
      if (!st.inView || document.hidden) {
        lastTime = now
        return
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // Smooth velocity damping on hover (pauses gracefully like imageory.in)
      const desired = st.reducedMotion || st.isHovered ? 0 : BASE_SPEED
      st.targetVelocity = desired
      st.velocity += (st.targetVelocity - st.velocity) * Math.min(1, dt * 8)

      const stride = st.cardW + CARD_GAP
      const totalWidth = trackItems.length * stride
      st.offset = (st.offset + st.velocity * dt) % totalWidth

      const { width, height, cardW, cardH, cardY } = st
      const edgeZone = Math.min(235, Math.max(96, width * 0.21))
      const cell = width < 640 ? 9 : 11

      // Fill warm archival alabaster background
      ctx.fillStyle = BG_COLOR
      ctx.fillRect(0, 0, width, height)

      // Delicate architectural baseline rule
      ctx.strokeStyle = 'rgba(21, 20, 18, 0.055)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, cardY + cardH + 16)
      ctx.lineTo(width, cardY + cardH + 16)
      ctx.stroke()

      let nextHoveredIndex = -1
      let nextHoveredCenterX = 0

      for (let idx = 0; idx < trackItems.length; idx += 1) {
        let x = idx * stride - st.offset
        while (x + cardW < -edgeZone * 0.4) x += totalWidth
        while (x > width + edgeZone * 0.4) x -= totalWidth
        if (x + cardW < -40 || x > width + 40) continue

        const item = trackItems[idx]
        const url = resolveImageUrl(item.imageUrl)
        const img = imageMap.get(url)
        const ready = Boolean(img && img.complete && img.naturalWidth > 0)

        const isPointerOver =
          st.isHovered &&
          st.pointerX >= x &&
          st.pointerX <= x + cardW &&
          st.pointerY >= cardY &&
          st.pointerY <= cardY + cardH

        if (isPointerOver) {
          nextHoveredIndex = idx
          nextHoveredCenterX = x + cardW / 2
        }

        // 1) Pure, unblemished gallery cover print with ambient shadow
        ctx.save()
        if (isPointerOver) {
          ctx.shadowColor = 'rgba(21, 20, 18, 0.22)'
          ctx.shadowBlur = 26
          ctx.shadowOffsetY = 12
        } else {
          ctx.shadowColor = 'rgba(21, 20, 18, 0.08)'
          ctx.shadowBlur = 16
          ctx.shadowOffsetY = 7
        }
        drawRoundedRectPath(ctx, x, cardY, cardW, cardH, CARD_RADIUS)
        ctx.fillStyle = CATEGORY_META[item.category].placeholder
        ctx.fill()
        ctx.restore()

        ctx.save()
        drawRoundedRectPath(ctx, x, cardY, cardW, cardH, CARD_RADIUS)
        ctx.clip()

        let crop = { sx: 0, sy: 0, sw: 1, sh: 1 }
        if (ready && img) {
          crop = computeCoverCrop(img, cardW, cardH)
          ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, x, cardY, cardW, cardH)
        }

        // Whisper-thin inner hairline (deepens gently on hover)
        ctx.strokeStyle = isPointerOver ? 'rgba(21, 20, 18, 0.72)' : 'rgba(21, 20, 18, 0.08)'
        ctx.lineWidth = isPointerOver ? 2 : 1
        drawRoundedRectPath(ctx, x + 0.5, cardY + 0.5, cardW - 1, cardH - 1, CARD_RADIUS - 0.5)
        ctx.stroke()
        ctx.restore()

        // 2) Imageory-inspired crisp square-pixel scatter dissolve at left & right edges
        const overlapsLeft = x < edgeZone
        const overlapsRight = x + cardW > width - edgeZone

        if (overlapsLeft || overlapsRight) {
          const seed = item.id * 13 + idx * 7
          const cols = Math.ceil(cardW / cell)
          const rows = Math.ceil(cardH / cell)

          for (let col = 0; col < cols; col += 1) {
            const tileX = x + col * cell
            const tileCenter = tileX + cell * 0.5

            let edgeProgress = 1
            let side: -1 | 0 | 1 = 0
            if (tileCenter < edgeZone) {
              edgeProgress = Math.max(0, tileCenter / edgeZone)
              side = -1
            } else if (tileCenter > width - edgeZone) {
              edgeProgress = Math.max(0, (width - tileCenter) / edgeZone)
              side = 1
            }
            if (side === 0) continue

            const eased = Math.pow(edgeProgress, 1.35)

            for (let row = 0; row < rows; row += 1) {
              const h = tileHash(seed, col, row)
              if (h <= eased) continue

              const tileY = cardY + row * cell
              const tileW = Math.min(cell, x + cardW - tileX) + 0.6
              const tileH = Math.min(cell, cardY + cardH - tileY) + 0.6

              ctx.fillStyle = BG_COLOR
              ctx.fillRect(tileX - 0.3, tileY - 0.3, tileW, tileH)

              if (ready && img && edgeProgress > 0.06 && h < eased + 0.28) {
                const scatterSeed = tileHash(seed + 97, col, row)
                const driftDist = (1 - edgeProgress) * (18 + scatterSeed * 34)
                const driftX = side * driftDist
                const driftY = (tileHash(seed + 193, col, row) - 0.5) * 14
                const pSize = Math.max(5, Math.round(cell * (0.55 + scatterSeed * 0.65)))

                const srcX = crop.sx + (col / cols) * crop.sw
                const srcY = crop.sy + (row / rows) * crop.sh
                const srcW = Math.max(1, crop.sw / cols)
                const srcH = Math.max(1, crop.sh / rows)

                ctx.save()
                ctx.globalAlpha = Math.min(0.95, edgeProgress * 1.4)
                ctx.drawImage(
                  img,
                  srcX,
                  srcY,
                  srcW,
                  srcH,
                  tileX + driftX,
                  tileY + driftY,
                  pSize,
                  pSize,
                )
                ctx.restore()
              }
            }
          }
        }
      }

      if (nextHoveredIndex !== st.hoveredIndex) {
        st.hoveredIndex = nextHoveredIndex
        if (nextHoveredIndex >= 0) {
          setHovered({
            item: trackItems[nextHoveredIndex],
            centerX: nextHoveredCenterX,
          })
        } else {
          setHovered(null)
        }
      } else if (nextHoveredIndex >= 0 && Math.abs(st.velocity) > 0.5) {
        setHovered({
          item: trackItems[nextHoveredIndex],
          centerX: nextHoveredCenterX,
        })
      }
    }

    rafId = window.requestAnimationFrame(renderFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
    }
  }, [trackItems])

  if (trackItems.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 pb-12 md:px-8">
        <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-signal-border bg-signal-panel-soft">
          <p className="text-xs uppercase tracking-[0.22em] text-signal-dim">
            Archive empty · add your first favorite
          </p>
        </div>
      </div>
    )
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    stateRef.current.isHovered = true
    stateRef.current.pointerX = event.clientX - rect.left
    stateRef.current.pointerY = event.clientY - rect.top
  }

  const handlePointerLeave = () => {
    stateRef.current.isHovered = false
    stateRef.current.pointerX = -1
    stateRef.current.pointerY = -1
    stateRef.current.hoveredIndex = -1
    setHovered(null)
  }

  const handleClick = () => {
    const idx = stateRef.current.hoveredIndex
    if (idx >= 0 && trackItems[idx]) {
      router.push(trackItems[idx].path)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full select-none">
      <div
        className="relative w-full overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleClick}
          role="region"
          aria-label="精选影音封面画廊，悬停暂停并点击查看详情"
          className={`block w-full ${hovered ? 'cursor-pointer' : 'cursor-default'}`}
        />
      </div>

      {/* Museum-grade dark charcoal caption bar on hover */}
      {hovered && (
        <div
          className="pointer-events-none absolute bottom-3 z-20 -translate-x-1/2 animate-[signal-fade_160ms_ease_both]"
          style={{
            left: `clamp(155px, ${Math.round(hovered.centerX)}px, calc(100% - 155px))`,
          }}
        >
          <div className="flex items-center gap-3 rounded-full border border-white/12 bg-signal-ink/95 px-4 py-2 text-xs text-[#f5f3ee] shadow-2xl backdrop-blur-md">
            <span
              className={`size-2 shrink-0 rounded-full ${CATEGORY_META[hovered.item.category].dotClass}`}
            />
            <span className="max-w-[180px] truncate font-display text-[0.85rem] text-[#fbf9f5]">
              {hovered.item.title}
            </span>
            <span className="hidden max-w-[120px] truncate text-[0.72rem] text-white/55 sm:inline">
              {hovered.item.meta}
            </span>
            <span className="border-l border-white/15 pl-2.5 font-display text-xs tabular-nums text-[#e6dfd3]">
              {hovered.item.score.toFixed(1)}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
