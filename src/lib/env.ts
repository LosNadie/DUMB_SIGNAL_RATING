import { z } from 'zod'

/**
 * Environment validation. Imported by server code only.
 *
 * Astro rewrite notes:
 *  - SQLite replaces Postgres: `DATABASE_PATH` points at the database file
 *    (default `./data/dumb.db`); there is no required `DATABASE_URL` anymore.
 *  - `AUTH_SECRET` has a safe development default so `pnpm dev` works with
 *    zero configuration; production builds must supply a real secret.
 *  - `siteUrl` is exported directly because `lib/seo/metadata.ts` (frozen in
 *    Round 1) imports it: `SITE_URL` wins, `NEXT_PUBLIC_SITE_URL` stays as a
 *    back-compat fallback.
 *
 * Optional integration keys are allowed to be empty: the corresponding admin
 * feature then returns a clear "not configured" error instead of crashing the
 * whole app at boot.
 */

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))

/** Local development default — NOT used when NODE_ENV === 'production'. */
const DEV_AUTH_SECRET = 'dumb-signal-dev-only-secret-change-me-32chars!!'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_PATH: z.string().default('data/dumb.db'),
  AUTH_SECRET: z.string().trim().optional(),
  SITE_URL: z.string().trim().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().trim().optional(),

  UPLOAD_DIR: z.string().default('data/uploads'),
  MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(8 * 1024 * 1024),

  AI_BASE_URL: z.string().url().default('https://api.deepseek.com'),
  AI_API_KEY: optionalString,
  AI_MODEL: z.string().default('deepseek-chat'),

  LASTFM_ENABLED: z
    .string()
    .default('true')
    .transform((value) => value !== 'false'),
  LASTFM_API_KEY: optionalString,
  LASTFM_BASE_URL: z.string().url().default('https://ws.audioscrobbler.com/2.0/'),
  LASTFM_AUTOCORRECT: z
    .string()
    .default('true')
    .transform((value) => value !== 'false'),

  TMDB_API_KEY: optionalString,
  TMDB_BASE_URL: z.string().url().default('https://api.themoviedb.org/3'),
  TMDB_IMAGE_BASE_URL: z.string().url().default('https://image.tmdb.org/t/p/original'),

  SEED_ADMIN_USERNAME: z.string().default('admin'),
  SEED_ADMIN_PASSWORD: z.string().default('admin123'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@dumb.com'),
})

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
    .join('\n')
  throw new Error(`Invalid environment configuration:\n${issues}`)
}

const raw = parsed.data
const isProd = raw.NODE_ENV === 'production'

// AUTH_SECRET: required (≥32 chars) in production; safe default in dev/test.
let authSecret = raw.AUTH_SECRET
if (!authSecret) {
  if (isProd) {
    throw new Error(
      'Invalid environment configuration:\n  - AUTH_SECRET: must be set to a 32+ character secret in production',
    )
  }
  authSecret = DEV_AUTH_SECRET
}
if (authSecret.length < 32) {
  if (isProd) {
    throw new Error(
      'Invalid environment configuration:\n  - AUTH_SECRET: must be at least 32 characters in production',
    )
  }
  authSecret = authSecret.padEnd(32, '0')
}

const baseUrl = raw.SITE_URL || raw.NEXT_PUBLIC_SITE_URL || 'http://localhost:4321'
if (!/^https?:\/\//.test(baseUrl)) {
  throw new Error(
    `Invalid environment configuration:\n  - SITE_URL: must be an absolute http(s) URL (got "${baseUrl}")`,
  )
}

export const env = {
  ...raw,
  AUTH_SECRET: authSecret,
  SITE_URL: baseUrl,
  NEXT_PUBLIC_SITE_URL: baseUrl,
}

export const isProduction = isProd
export const siteUrl = baseUrl.replace(/\/+$/, '')
