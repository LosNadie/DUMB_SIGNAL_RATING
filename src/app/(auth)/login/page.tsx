import type { Metadata } from 'next'
import Link from 'next/link'

import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: '登录',
  robots: { index: false, follow: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams

  return (
    <div className="signal-grid-bg flex min-h-svh flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-signal-border bg-signal-panel-soft p-8 shadow-[0_24px_60px_-30px_rgba(21,20,18,0.2)] md:p-10">
        <Link href="/" className="mb-6 flex flex-col items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full border border-signal-ink/70">
            <span className="size-2.5 rounded-full bg-accent-terracotta" />
          </span>
          <span className="signal-logo text-lg font-medium text-signal-ink">DUMB SIGNAL</span>
        </Link>
        <p className="mb-7 text-center text-[0.68rem] font-medium uppercase tracking-[0.22em] text-signal-dim">
          Access the personal archive
        </p>
        <LoginForm next={next} />
      </div>
    </div>
  )
}
