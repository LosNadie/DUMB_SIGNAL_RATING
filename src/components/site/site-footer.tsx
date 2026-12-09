import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/8 bg-signal-ink text-[#f5f3ee]">
      <div className="mx-auto max-w-[1320px] px-5 py-14 md:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex size-6 items-center justify-center rounded-full border border-white/30">
                <span className="size-1.5 rounded-full bg-accent-terracotta" />
              </span>
              <p className="signal-logo text-base font-medium text-[#fbf9f5]">DUMB SIGNAL</p>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/50">
              一座私人影音档案馆 —— 克制地收藏反复回听的专辑、动漫与电影，留下时间里真正沉下来的信号。
            </p>
          </div>

          <nav aria-label="页脚导航" className="flex flex-wrap gap-x-7 gap-y-2 text-xs text-white/60">
            <Link href="/music" className="transition-colors hover:text-[#fbf9f5]">
              音乐乐评
            </Link>
            <Link href="/anime" className="transition-colors hover:text-[#fbf9f5]">
              动漫档案
            </Link>
            <Link href="/movie" className="transition-colors hover:text-[#fbf9f5]">
              电影笔记
            </Link>
            <Link href="/about" className="transition-colors hover:text-[#fbf9f5]">
              关于
            </Link>
            <Link href="/sitemap.xml" className="text-white/35 transition-colors hover:text-white/70">
              Sitemap
            </Link>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-[0.7rem] tracking-[0.08em] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>DUMB SIGNAL — Hear deeper, rate louder.</p>
          <p>Personal Monograph · Sound / Anime / Cinema</p>
        </div>
      </div>
    </footer>
  )
}
