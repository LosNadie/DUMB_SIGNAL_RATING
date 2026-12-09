import Image from 'next/image'

import type { CategoryAccent } from '@/components/catalog/catalog-header'
import { resolveImageUrl } from '@/lib/images'

export interface DetailHeroProps {
  title: string
  subtitle?: string
  eyebrow: string
  score: number | string
  imageUrl?: string | null
  backgroundImage?: string | null
  facts: { label: string; value: string }[]
  genres?: string[]
  accent?: CategoryAccent
  children?: React.ReactNode
}

const ACCENT_DOT: Record<CategoryAccent, string> = {
  music: 'bg-accent-terracotta',
  anime: 'bg-accent-slate',
  movie: 'bg-accent-pine',
}

function formatScore(score: number | string): string {
  const value = Number(score)
  return Number.isFinite(value) ? value.toFixed(1) : '—'
}

export function DetailHero({
  title,
  subtitle,
  eyebrow,
  score,
  imageUrl,
  backgroundImage,
  facts,
  genres,
  accent = 'music',
  children,
}: DetailHeroProps) {
  return (
    <section className="relative overflow-hidden bg-signal-ink text-[#fbf9f5]">
      {backgroundImage && (
        <div className="absolute inset-0">
          <Image
            src={resolveImageUrl(backgroundImage)}
            alt=""
            fill
            sizes="100vw"
            className="scale-105 object-cover opacity-22 blur-lg"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-signal-ink/75 via-signal-ink/88 to-signal-ink" />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-[1140px] px-5 pb-16 pt-12 md:px-8 md:pb-20 md:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-white/75">
          <span className={`size-1.5 rounded-full ${ACCENT_DOT[accent]}`} />
          {eyebrow}
        </span>

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:gap-12">
          <div className="relative mx-auto w-56 shrink-0 sm:w-64 md:mx-0">
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/15 bg-signal-ink-soft shadow-2xl">
              <Image
                src={resolveImageUrl(imageUrl)}
                alt={title}
                fill
                sizes="(max-width: 768px) 60vw, 256px"
                className="object-cover"
                priority
              />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="font-display text-3xl font-medium leading-tight text-[#fbf9f5] sm:text-4xl md:text-5xl">
              {title}
            </h1>
            {subtitle && <p className="mt-3 text-base text-white/65 md:text-lg">{subtitle}</p>}

            <div className="mt-7 flex flex-wrap items-end gap-6">
              <div className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 backdrop-blur-sm">
                <p className="text-[0.6rem] font-medium uppercase tracking-[0.24em] text-white/50">
                  SIGNAL SCORE
                </p>
                <p className="mt-1 font-display text-4xl font-normal leading-none tabular-nums text-[#fbf9f5] md:text-5xl">
                  {formatScore(score)}
                  <span className="ml-1 text-base text-white/35">/ 10</span>
                </p>
              </div>
              {genres && genres.length > 0 && (
                <ul className="flex flex-wrap gap-2 pb-1">
                  {genres.map((genre) => (
                    <li
                      key={genre}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs text-white/75"
                    >
                      {genre}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {facts.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-6 text-sm sm:grid-cols-3">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-white/40">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-white/90">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {children}
          </div>
        </div>
      </div>
    </section>
  )
}
