import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

// eslint-config-next was removed with Next.js. Until the Astro rewrite lands,
// lint only the plain JS/TS that no longer depends on legacy Next files.
const eslintConfig = [
  {
    ignores: [
      'node_modules/**',
      '.astro/**',
      'dist/**',
      '.next/**',
      'data/**',
      '.claude/**',
      'dumb-frontend/**',
      'dumb-backend/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
      'src/app/**',
      'src/actions/**',
      'src/components/**',
      'src/server/**',
      'src/lib/data/**',
      'prisma/**',
      'scripts/**',
    ],
  },
  ...compat.extends('eslint:recommended'),
]

export default eslintConfig
