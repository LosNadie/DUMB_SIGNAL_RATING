import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { resolveImageUrl } from '@/lib/images'
import type { CoverAspect } from './cover-card'

export interface CatalogSpotlightProps {
  href: string
  title: string
  metaLine: string
  secondaryLine?: string | null
  excerpt?: string | null
  imageUrl?: string | null
  backgroundUrl?: string | null
  score: number | string
  ctaLabel: string
  aspect?: CoverAspect
}

export function CatalogSpotlight({
  href,
  title,
  metaLine,
  secondaryLine,
  excerpt,
  imageUrl,
  backgroundUrl,
  score,
  ctaLabel,
  aspect = 'portrait',
}: CatalogSpotlightProps) {
  const coverSrc = resolveImageUrl(imageUrl)
  const bgSrc = resolveImageUrl(backgroundUrl || imageUrl)
  const isSquare = aspect === 'square'

  return (
    <article className="liquid-glass relative mt-8 overflow-hidden rounded-[26px] transition-[border-color,box-shadow] duration-300 hover:border-white/24">
      {/* Ambient liquid refraction from the artwork */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={bgSrc}
          alt=""
          fill
          sizes="100vw"
          className="scale-110 object-cover opacity-[0.16] blur-3xl"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] via-[#0e1015]/78 to-[#0a0b0e]/92" />
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      </div>

      <Link
        href={href}
        className={`group relative z-10 grid items-center gap-7 p-6 sm:p-8 lg:gap-11 lg:p-9 ${
          isSquare ? 'lg:grid-cols-[260px_1fr]' : 'lg:grid-cols-[220px_1fr]'
        }`}
      >
        <div
          className={`relative mx-auto w-full overflow-hidden rounded-[18px] border border-white/18 bg-[#0c0d11] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_24px_56px_-18px_rgba(0,0,0,0.95)] lg:mx-0 lg:max-w-none ${
            isSquare ? 'aspect-square max-w-[260px]' : 'aspect-[3/4] max-w-[210px]'
          }`}
        >
          <Image
            src={coverSrc}
            alt={title}
            fill
            sizes="(max-width: 1024px) 260px, 280px"
            priority
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
          />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="chrome-text text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-3xl md:text-[2.125rem]">
              {title}
            </h2>
            <span className="chrome-text text-2xl font-semibold tabular-nums sm:text-3xl">
              {Number(score).toFixed(1)}
            </span>
          </div>

          <p className="mt-2.5 text-[0.9375rem] text-[#c2c8d3]">{metaLine}</p>

          {secondaryLine && (
            <p className="mt-1.5 text-[0.875rem] text-[#848b98]">{secondaryLine}</p>
          )}

          {excerpt && (
            <p className="mt-4 max-w-[60ch] text-[0.9375rem] leading-[1.85] text-[#9ca3b0]">
              {excerpt}
            </p>
          )}

          <span className="mt-6 inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-[#e4e8f0] transition-colors duration-200 group-hover:text-white">
            <span>{ctaLabel}</span>
            <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  )
}
