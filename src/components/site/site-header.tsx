import { Plus, Search } from 'lucide-react'
import Link from 'next/link'

import type { CurrentUser } from '@/types/auth'

import { SiteNav } from './site-nav'
import { UserMenu } from './user-menu'

export function SiteHeader({ user }: { user: CurrentUser | null }) {
  const isCurator = user?.role === 'ADMIN' || user?.role === 'EDITOR'

  return (
    <header className="sticky top-0 z-40 border-b border-signal-border/80 bg-signal-bg/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-4 px-5 md:gap-8 md:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 transition-opacity hover:opacity-75"
        >
          {/* Minimalist aperture / signal colophon mark */}
          <span
            aria-hidden
            className="flex size-7 items-center justify-center rounded-full border border-signal-ink/75"
          >
            <span className="size-2 rounded-full bg-accent-terracotta transition-transform duration-300 group-hover:scale-125" />
          </span>
          <span className="signal-logo text-sm font-medium text-signal-ink sm:text-[0.95rem]">
            DUMB
          </span>
        </Link>

        <div className="hidden sm:block">
          <SiteNav />
        </div>

        <div className="ml-auto flex items-center gap-2.5">
          {isCurator && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-accent-terracotta/40 bg-accent-terracotta/8 px-3.5 py-1.5 text-xs font-medium text-accent-terracotta transition-colors hover:bg-accent-terracotta hover:text-[#fbf9f5] md:inline-flex"
            >
              <Plus className="size-3.5" />
              收录
            </Link>
          )}

          <Link
            href="/search"
            aria-label="搜索"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-signal-border bg-signal-panel-soft px-3.5 text-xs text-signal-muted transition-colors hover:border-signal-ink/40 hover:text-signal-ink"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">搜索</span>
          </Link>

          <UserMenu user={user} />
        </div>
      </div>

      <div className="flex items-center justify-center border-t border-signal-border/70 px-4 py-2 sm:hidden">
        <SiteNav />
      </div>
    </header>
  )
}
