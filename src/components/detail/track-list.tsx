import { cleanTrackName, isLeadTrack } from '@/lib/legacy-content'

export function TrackList({ tracks, mvUrl }: { tracks: string[]; mvUrl?: string | null }) {
  if (!tracks.length && !mvUrl) return null

  return (
    <section
      aria-labelledby="tracks-heading"
      className="mt-14 rounded-2xl border border-signal-border bg-signal-panel-soft p-6 md:p-8"
    >
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="size-1.5 rounded-full bg-accent-terracotta" />
          <h2
            id="tracks-heading"
            className="text-xs font-medium uppercase tracking-[0.22em] text-signal-muted"
          >
            Tracklist · 曲目表
          </h2>
        </div>
        {mvUrl && (
          <a
            href={mvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium uppercase tracking-[0.16em] text-accent-terracotta underline underline-offset-4 transition-opacity hover:opacity-75"
          >
            观看 MV ↗
          </a>
        )}
      </div>

      <ol className="mt-5 grid gap-x-8 gap-y-0 sm:grid-cols-2">
        {tracks.map((track, index) => (
          <li
            key={`${track}-${index}`}
            className="flex items-baseline gap-3.5 border-b border-signal-border/80 py-2.5 text-sm"
          >
            <span className="w-6 shrink-0 text-right text-xs tabular-nums text-signal-dim">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className={isLeadTrack(track) ? 'font-medium text-signal-ink' : 'text-signal-muted'}>
              {cleanTrackName(track)}
            </span>
            {isLeadTrack(track) && (
              <span className="ml-auto text-[0.6rem] font-medium uppercase tracking-[0.18em] text-accent-terracotta">
                Lead
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
