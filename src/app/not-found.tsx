import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="signal-grid-bg flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-signal-border bg-signal-panel-soft px-4 py-1 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-signal-muted">
        <span className="size-1.5 rounded-full bg-accent-terracotta" />
        Signal Lost · 404
      </span>
      <h1 className="mt-5 font-display text-4xl font-medium text-signal-ink md:text-5xl">
        这个页面不存在
      </h1>
      <p className="mt-3 max-w-sm text-sm text-signal-muted">
        链接可能已失效，或这条收藏已经被移动。
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-signal-ink px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf9f5] transition-colors hover:bg-[#2b2926]"
        >
          返回首页
        </Link>
        <Link
          href="/search"
          className="rounded-full border border-signal-border bg-signal-panel-soft px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-signal-ink transition-colors hover:border-signal-ink"
        >
          搜索档案
        </Link>
      </div>
    </div>
  )
}
