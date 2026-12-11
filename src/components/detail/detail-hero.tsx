import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import type { CategoryAccent } from '@/components/catalog/catalog-header'
import type { CoverAspect } from '@/components/catalog/cover-card'
import { resolveImageUrl } from '@/lib/images'

export interface DetailHeroProps {
  title: string
  subtitle?: string
  backHref: string
  backLabel: string
  score: number | string
  imageUrl?: string | null
  backgroundImage?: string | null
  facts: { label: string; value: string }[]
  genres?: string[]
  accent?: CategoryAccent
  aspect?: CoverAspect
  children?: React.ReactNode
}

const ASPECT_CLASS: Record<CoverAspect, string> = {
  square: 'aspect-square w-60 sm:w-68',
  portrait: 'aspect-[3/4] w-56 sm:w-64',
  poster: 'aspect-[3/4] w-56 sm:w-64',
}

function formatScore(score: number | string): string {
  const value = Number(score)
  return Number.isFinite(value) ? value.toFixed(1) : '—'
}

export function DetailHero({
  title,
  subtitle,
  backHref,
  backLabel,
  score,
  imageUrl,
  backgroundImage,
  facts,
  genres,
  aspect = 'portrait',
  children,
}: DetailHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0b0b0d] text-[#f2f4f8]">
      {backgroundImage && (
        <div className="pointer-events-none absolute inset-0">
          <Image
            src={resolveImageUrl(backgroundImage)}
            alt=""
            fill
            sizes="100vw"
            className="scale-110 object-cover opacity-22 blur-2xl"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0d]/72 via-[#0b0b0d]/88 to-[#0b0b0d]" />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-[1140px] px-5 pb-14 pt-24 sm:pt-28 md:px-8 md:pb-18">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-[0.875rem] text-[#9ca2ae] transition-colors duration-200 hover:text-white"
        >
          <ArrowLeft className="size-4" />
          <span>{backLabel}</span>
        </Link>

        <div className="liquid-glass mt-7 rounded-[26px] p-6 sm:p-8 md:p-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-11">
            <div className="relative mx-auto shrink-0 md:mx-0">
              <div
                className={`relative ${ASPECT_CLASS[aspect]} overflow-hidden rounded-[18px] border border-white/18 bg-[#0c0d11] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_28px_64px_-20px_rgba(0,0,0,0.95)]`}
              >
                <Image
                  src={resolveImageUrl(imageUrl)}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 60vw, 272px"
                  className="object-cover"
                  priority
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="chrome-text text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl md:text-[2.75rem]">
                {title}
              </h1>

              {subtitle && (
                <p className="mt-3 text-base text-[#c3c8d2] md:text-lg">
                  {subtitle}
                  {genres && genres.length > 0 ? (
                    <span className="text-[#787e8a]"> · {genres.join(' / ')}</span>
                  ) : null}
                </p>
              )}

              <div className="mt-6 flex items-baseline gap-2.5">
                <span className="chrome-text text-4xl font-semibold leading-none tabular-nums md:text-5xl">
                  {formatScore(score)}
                </span>
                <span className="text-sm text-[#787e8a]">/ 10</span>
              </div>

              {facts.length > 0 && (
                <dl className="mt-7 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-white/10 pt-6 sm:grid-cols-3">
                  {facts.map((fact) => (
                    <div key={fact.label}>
                      <dt className="text-[0.8125rem] text-[#7e8490]">{fact.label}</dt>
                      <dd className="mt-1 text-[0.9375rem] font-medium text-[#eef1f6]">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
