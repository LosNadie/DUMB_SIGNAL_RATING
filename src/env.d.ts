/// <reference types="astro/client" />

import type { SessionUser } from '@/types/auth'

declare global {
  namespace App {
    interface Locals {
      /** Populated by `src/middleware.ts` from the verified session cookie. */
      user: SessionUser | null
    }
  }
}

export {}
