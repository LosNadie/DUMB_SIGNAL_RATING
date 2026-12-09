import Link from 'next/link'

export type CategoryAccent = 'music' | 'anime' | 'movie'

const ACCENT_THEME: Record<CategoryAccent, { rule: string; dot: string }> = {
  music: { rule: 'bg-accent-terracotta', dot: 'bg-accent-terracotta' },
  anime: { rule: 'bg-accent-slate', dot: 'bg-accent-slate' },
  movie: { rule: 'bg-accent-pine', dot: 'bg-accent-pine' },
}

export function CatalogHeader({
  title,
  label,
  description,
  count,
  accent = 'music',
}: {
  title: string
  label: string
  description: string
  count: number
  accent?: CategoryAccent
}) {
  const theme = ACCENT_THEME[accent]

  return (
    <div className="pb-6 pt-10">
      <div className="relative overflow-hidden rounded-2xl border border-signal-border bg-signal-panel-soft">
        <div className={`h-[3px] w-full ${theme.rule}`} />
        <div className="p-7 md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-signal-dim transition-colors hover:text-signal-ink"
            >
              ← 返回首页
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full border border-signal-border bg-signal-bg px-3.5 py-1 text-xs font-medium tabular-nums text-signal-ink">
              <span className={`size-1.5 rounded-full ${theme.dot}`} />
              共 {count} 条收录
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-signal-dim">
                {label}
              </p>
              <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-signal-ink md:text-5xl">
                {title}
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-signal-muted">{description}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
