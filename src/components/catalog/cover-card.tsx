import Image from 'next/image'
import Link from 'next/link'

import { resolveImageUrl } from '@/lib/images'
import type { CategoryAccent } from './catalog-header'

export interface CoverCardProps {
  href: string
  title: string
  meta: string
  imageUrl: string | null | undefined
  score: number | string
  eyebrow?: string
  genres?: string[]
  priority?: boolean
  accent?: CategoryAccent
}

const DOT_COLOR: Record<CategoryAccent, string> = {
  music: 'bg-accent-terracotta',
  anime: 'bg-accent-slate',
  movie: 'bg-accent-pine',
}

function formatScore(score: number | string): string {
  const value = Number(score)
  return Number.isFinite(value) ? value.toFixed(1) : '—'
}

export function CoverCard({
  href,
  title,
  meta,
  imageUrl,
  score,
  eyebrow,
  genres,
  priority = false,
  accent = 'music',
}: CoverCardProps) {
  return (
    <article className="group">
      <Link href={href} className="block focus-visible:outline-none">
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-signal-border bg-signal-panel transition-all duration-500 group-hover:-translate-y-1 group-hover:border-signal-ink/35 group-hover:shadow-[0_20px_42px_-20px_rgba(21,20,18,0.28)] group-focus-visible:ring-2 group-focus-visible:ring-signal-ink">
          <Image
            src={resolveImageUrl(imageUrl)}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <span className="absolute right-2.5 top-2.5 rounded-md border border-white/15 bg-signal-ink/80 px-2 py-0.5 font-display text-xs tabular-nums text-[#fbf9f5] backdrop-blur-md">
            {formatScore(score)}
          </span>
        </div>

        <div className="mt-3.5 px-0.5">
          {eyebrow && (
            <p className="mb-1 flex items-center gap-1.5 text-[0.62rem] font-medium uppercase tracking-[0.18em] text-signal-dim">
              <span className={`size-1.5 rounded-full ${DOT_COLOR[accent]}`} />
              <span>{eyebrow}</span>
            </p>
          )}
          <h3 className="line-clamp-2 font-display text-[1.05rem] font-medium leading-snug text-signal-ink transition-colors group-hover:text-accent-terracotta">
            {title}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-signal-muted">{meta}</p>
          {genres && genres.length > 0 && (
            <p className="mt-2 line-clamp-1 text-[0.66rem] tracking-[0.06em] text-signal-dim">
              {genres.slice(0, 3).join(' · ')}
            </p>
          )}
        </div>
      </Link>
    </article>
  )
}
