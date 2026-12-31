'use client'

import { Toaster as SonnerToaster } from 'sonner'

/**
 * Shared sonner mount (was in the Next.js root layout). Mounted once per
 * page that can raise toasts: the admin shell and the comment form.
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#151412',
          color: '#f5f3ee',
          border: '1px solid rgba(245,243,238,0.14)',
          borderRadius: '10px',
        },
      }}
    />
  )
}
