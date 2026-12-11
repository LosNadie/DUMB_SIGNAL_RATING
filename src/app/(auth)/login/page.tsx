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
    <div className="chrome-stage-bg flex min-h-svh flex-col items-center justify-center px-5 py-16 text-[#f2f4f8]">
      <div className="chrome-panel w-full max-w-md rounded-2xl p-8 md:p-10">
        <Link href="/" className="mb-8 flex flex-col items-center">
          <span className="chrome-text signal-logo text-2xl font-semibold tracking-[0.34em]">
            DUMB
          </span>
        </Link>
        <LoginForm next={next} />
      </div>
    </div>
  )
}
