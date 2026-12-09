'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { logoutAction } from '@/actions/auth'
import type { CurrentUser } from '@/types/auth'

export function UserMenu({ user }: { user: CurrentUser | null }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex h-9 items-center rounded-full bg-signal-ink px-4 text-xs font-medium tracking-[0.1em] text-[#f5f3ee] transition-colors hover:bg-[#2b2926]"
      >
        登录
      </Link>
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-signal-border bg-signal-panel-soft px-3.5 text-xs font-medium text-signal-ink transition-colors hover:border-signal-ink/40"
      >
        <span className="size-1.5 rounded-full bg-accent-pine" />
        <span className="max-w-[7rem] truncate">{user.username}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-48 overflow-hidden rounded-xl border border-signal-border bg-signal-panel-soft py-1.5 shadow-xl"
        >
          <Link
            href="/profile"
            role="menuitem"
            className="block px-4 py-2.5 text-xs font-medium text-signal-ink transition-colors hover:bg-signal-panel"
          >
            个人主页
          </Link>
          {(user.role === 'ADMIN' || user.role === 'EDITOR') && (
            <>
              <Link
                href="/admin"
                role="menuitem"
                className="block px-4 py-2.5 text-xs font-medium text-signal-ink transition-colors hover:bg-signal-panel"
              >
                收藏后台
              </Link>
              <Link
                href="/admin/reviews/new"
                role="menuitem"
                className="flex items-center gap-2 px-4 py-2 text-xs text-signal-muted transition-colors hover:bg-signal-panel hover:text-signal-ink"
              >
                <span className="size-1.5 rounded-full bg-accent-terracotta" />
                收藏专辑
              </Link>
              <Link
                href="/admin/anime/new"
                role="menuitem"
                className="flex items-center gap-2 px-4 py-2 text-xs text-signal-muted transition-colors hover:bg-signal-panel hover:text-signal-ink"
              >
                <span className="size-1.5 rounded-full bg-accent-slate" />
                收藏动漫
              </Link>
              <Link
                href="/admin/movies/new"
                role="menuitem"
                className="flex items-center gap-2 px-4 py-2 text-xs text-signal-muted transition-colors hover:bg-signal-panel hover:text-signal-ink"
              >
                <span className="size-1.5 rounded-full bg-accent-pine" />
                收藏电影
              </Link>
            </>
          )}
          <div className="my-1 border-t border-signal-border" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void logoutAction().then(() => {
                setOpen(false)
                router.refresh()
              })
            }}
            className="block w-full cursor-pointer px-4 py-2.5 text-left text-xs text-signal-muted transition-colors hover:bg-signal-ink hover:text-[#f5f3ee]"
          >
            退出登录
          </button>
        </div>
      )}
    </div>
  )
}
