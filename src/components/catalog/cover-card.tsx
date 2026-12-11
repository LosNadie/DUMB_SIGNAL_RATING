import Image from 'next/image'
import Link from 'next/link'

import { resolveImageUrl } from '@/lib/images'
import type { CategoryAccent } from './catalog-header'

export type CoverAspect = 'square' | 'portrait' | 'poster'

export interface CoverCardProps {
  href: string
  title: string
  meta: string
  submeta?: string
  imageUrl: string | null | undefined
  score: number | string
  genres?: string[]
  priority?: boolean
  accent?: CategoryAccent
  aspect?: CoverAspect
}

const ASPECT_CLASS: Record<CoverAspect, string> = {
  square: 'aspect-square',
  portrait: 'aspect-[3/4]',
  poster: 'aspect-[3/4]',
}

function formatScore(score: number | string): string {
  const value = Number(score)
  return Number.isFinite(value) ? value.toFixed(1) : '—'
}

export function CoverCard({
  href,
  title,
  meta,
  submeta,
  imageUrl,
  score,
  genres,
  priority = false,
  aspect = 'portrait',
}: CoverCardProps) {
  const resolved = resolveImageUrl(imageUrl)

  return (
    <article className="group">
      <Link
        href={href}
        className="liquid-glass-card relative flex h-full flex-col overflow-hidden rounded-[22px] p-3 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-white/28 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_28px_60px_-24px_rgba(0,0,0,0.96),0_0_34px_-16px_rgba(220,230,248,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        {/* Subtle internal artwork refraction inside the liquid glass body */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
          <Image
            src={resolved}
            alt=""
            fill
            sizes="160px"
            className="scale-125 object-cover opacity-[0.085] blur-3xl transition-opacity duration-500 group-hover:opacity-[0.19]"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-black/30" />
          <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        {/* Framed cover artwork */}
        <div
          className={`relative z-10 ${ASPECT_CLASS[aspect]} overflow-hidden rounded-[14px] border border-white/14 bg-[#0d0e12] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.9)]`}
        >
          <Image
            src={resolved}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
        </div>

        {/* Clean unified card typography */}
        <div className="relative z-10 flex flex-1 flex-col px-1 pb-1 pt-3.5">
          <div className="flex items-baseline justify-between gap-2.5">
            <h3 className="line-clamp-1 text-[0.9375rem] font-medium tracking-[-0.015em] text-[#f2f4f8] transition-colors duration-200 group-hover:text-white">
              {title}
            </h3>
            <span className="chrome-text shrink-0 text-[0.9375rem] font-semibold tabular-nums">
              {formatScore(score)}
            </span>
          </div>

          <p className="mt-1 line-clamp-1 text-[0.8125rem] text-[#979eab]">
            {meta}
            {submeta ? <span className="text-[#69707d]"> · {submeta}</span> : null}
          </p>

          {genres && genres.length > 0 && (
            <p className="mt-auto pt-2.5 line-clamp-1 text-[0.8125rem] text-[#6d7482]">
              {genres.slice(0, 3).join(' / ')}
            </p>
          )}
        </div>
      </Link>
    </article>
  )
}
