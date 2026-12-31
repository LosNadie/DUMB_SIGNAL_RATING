import { useState } from 'react'

import { resolveImageUrl } from '@/lib/images'

/** Same serif as the focus caption, for the fallback plate. */
const PLATE_SERIF =
  'var(--font-display), "Songti SC", "Source Han Serif SC", "Noto Serif SC", "STSong", "SimSun", Georgia, serif'

/**
 * Cover artwork with a dignified failure state: when a remote source is
 * unreachable the plate degrades into a quiet typographic card instead of a
 * broken-image icon and exposed alt text.
 */
export function CoverImage({
  src,
  title,
  priority,
  className = '',
}: {
  src: string | null | undefined
  title: string
  sizes?: string
  priority?: boolean
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const url = resolveImageUrl(src)

  if (failed) {
    return (
      <span className="absolute inset-0 flex items-center justify-center bg-[#101116] px-2.5">
        <span
          style={{ fontFamily: PLATE_SERIF }}
          className="line-clamp-3 text-center text-[0.6875rem] leading-[1.5] tracking-[0.04em] text-white/38 sm:text-[0.8125rem]"
        >
          {title}
        </span>
      </span>
    )
  }

  return (
    <img
      src={url}
      alt={title}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  )
}
