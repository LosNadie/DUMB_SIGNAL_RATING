export type CategoryAccent = 'music' | 'anime' | 'movie'

export function CatalogHeader({
  title,
  description,
  count,
  averageScore,
  unit = '部',
}: {
  title: string
  description: string
  count: number
  averageScore?: number | null
  unit?: string
  accent?: CategoryAccent
}) {
  return (
    <header className="pb-7 pt-10 md:pb-9 md:pt-14">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="chrome-text text-3xl font-semibold tracking-[-0.03em] sm:text-4xl md:text-[2.75rem] md:leading-[1.12]">
            {title}
          </h1>
          <p className="mt-3 max-w-[54ch] text-[0.9375rem] leading-relaxed text-[#9299a6]">
            {description}
          </p>
        </div>

        <div className="flex items-baseline gap-7 text-[0.875rem]">
          <div className="flex items-baseline gap-2">
            <span className="text-[#727986]">收录</span>
            <span className="text-xl font-medium tabular-nums text-[#eef1f6]">
              {count}
              <span className="ml-0.5 text-[0.8125rem] font-normal text-[#727986]">{unit}</span>
            </span>
          </div>
          {typeof averageScore === 'number' && Number.isFinite(averageScore) && (
            <div className="flex items-baseline gap-2">
              <span className="text-[#727986]">均分</span>
              <span className="chrome-text text-xl font-semibold tabular-nums">
                {averageScore.toFixed(1)}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
