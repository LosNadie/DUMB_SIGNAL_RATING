import type { Metadata } from 'next'

import { LiquidMetalHero } from '@/components/home/liquid-metal-hero'
import { JsonLd } from '@/components/seo/json-ld'
import { ChromeBackdrop } from '@/components/site/chrome-backdrop'
import { websiteJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata, SITE_DESCRIPTION } from '@/lib/seo/metadata'

export const metadata: Metadata = {
  ...buildMetadata({
    title: 'DUMB',
    description: SITE_DESCRIPTION,
    path: '/',
    keywords: ['个人网站', '乐评', '动漫', '电影', '影音档案', 'DUMB SIGNAL'],
  }),
  title: { absolute: 'DUMB' },
}

export default function HomePage() {
  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <section aria-label="DUMB" className="relative h-svh w-full overflow-hidden bg-[#0b0b0d]">
        <h1 className="sr-only">DUMB</h1>

        {/* Flowing liquid chrome — the whole page is this surface */}
        <ChromeBackdrop tone="hero" />

        <div className="absolute inset-0">
          <LiquidMetalHero />
        </div>
      </section>
    </>
  )
}
