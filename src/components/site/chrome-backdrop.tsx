import { LiquidChrome } from '@/components/home/liquid-chrome'

/**
 * Shared liquid-chrome backdrop.
 *
 * `hero` sits behind the wordmark on the home page; `ambient` is the same
 * surface pushed much further back — heavier blur, lower exposure — so the
 * archive ring stays the only thing in focus.
 */
const TONES = {
  hero: {
    shell: 'bg-[#07080a]',
    flow: 'scale-[1.04] blur-[3px] brightness-[0.7]',
    scrim: [
      'radial-gradient(ellipse 74% 62% at 50% 48%, rgba(6,6,8,0.52) 0%, rgba(6,6,8,0.28) 55%, rgba(6,6,8,0) 100%)',
    ].join(', '),
    chrome: {
      speed: 0.18,
      amplitude: 0.32,
      frequencyX: 2.6,
      frequencyY: 2.6,
      detail: 5,
      roughness: 0.28,
    },
  },
  ambient: {
    shell: 'bg-[#08090b]',
    flow: 'scale-[1.08] blur-[12px] brightness-[0.4] contrast-[1.06]',
    scrim: [
      'radial-gradient(ellipse 62% 54% at 50% 44%, rgba(8,9,11,0.9) 0%, rgba(8,9,11,0.7) 48%, rgba(8,9,11,0.24) 78%, rgba(8,9,11,0) 100%)',
      'linear-gradient(to bottom, rgba(8,9,11,0.55) 0%, rgba(8,9,11,0) 26%, rgba(8,9,11,0) 72%, rgba(8,9,11,0.72) 100%)',
    ].join(', '),
    chrome: {
      speed: 0.13,
      amplitude: 0.34,
      frequencyX: 2.2,
      frequencyY: 2.2,
      detail: 5,
      roughness: 0.34,
    },
  },
} as const

export type ChromeTone = keyof typeof TONES

export function ChromeBackdrop({
  tone = 'hero',
  className = '',
}: {
  tone?: ChromeTone
  className?: string
}) {
  const preset = TONES[tone]

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${preset.shell} ${className}`}
    >
      <div className={`absolute inset-0 ${preset.flow}`}>
        <LiquidChrome
          color="#ffffff"
          maxDevicePixelRatio={1.5}
          thickness={1}
          exposure={1}
          {...preset.chrome}
        />
      </div>
      <div className="absolute inset-0" style={{ backgroundImage: preset.scrim }} />
    </div>
  )
}
