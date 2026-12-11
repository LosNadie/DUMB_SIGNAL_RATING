import { cleanTrackName, isLeadTrack } from '@/lib/legacy-content'

export function TrackList({ tracks, mvUrl }: { tracks: string[]; mvUrl?: string | null }) {
  if (!tracks.length && !mvUrl) return null

  return (
    <section aria-labelledby="tracks-heading" className="mt-14 border-t border-white/10 pt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="tracks-heading" className="chrome-text font-display text-2xl font-medium">
          曲目表
        </h2>
        {mvUrl && (
          <a
            href={mvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[0.875rem] font-medium text-[#dde1e8] underline decoration-white/35 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white"
          >
            观看 MV ↗
          </a>
        )}
      </div>

      <ol className="mt-6 grid gap-x-10 gap-y-0 sm:grid-cols-2">
        {tracks.map((track, index) => {
          const lead = isLeadTrack(track)
          return (
            <li
              key={`${track}-${index}`}
              className="flex items-baseline gap-4 border-b border-white/10 py-3 text-[0.9375rem]"
            >
              <span className="w-6 shrink-0 text-right text-[0.8125rem] tabular-nums text-[#767c88]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className={lead ? 'font-medium text-[#f2f4f8]' : 'text-[#9ca2ae]'}>
                {cleanTrackName(track)}
              </span>
              {lead && (
                <span className="ml-auto text-[0.8125rem] text-[#cfd5e0]">推荐</span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
