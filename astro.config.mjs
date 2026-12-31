import { fileURLToPath } from 'node:url'

import node from '@astrojs/node'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
  // Reverse proxies (nginx / caddy / pm2 sit in front of the standalone server)
  // and form/API tests send origin headers we do not want Astro to reject.
  security: { checkOrigin: false },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    ssr: {
      // Native modules must be loaded by Node at runtime, never bundled by Vite.
      external: ['better-sqlite3', 'sharp'],
    },
  },
})
