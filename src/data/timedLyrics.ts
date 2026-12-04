// Time-synced lyrics (TSL), BA-179 "Add time-synced lyrics to the track".
// Charged per artist: once an artist is activated, every later release with that
// artist gets time-synced lyrics at no extra cost. Ditto+ RLS users get it free and
// skip the artist step.
import { reactive } from 'vue'
import { mockArtists } from './videoMockData'
import { TIMED_LYRICS_PRICE } from './releaseBuilderMockData'
import type { BuilderTrack } from './releaseBuilderMockData'

// Demo state from the URL: ?mxm=connected skips the Musixmatch step, ?plan=rls shows
// the Ditto+ RLS version.
const params = new URLSearchParams(window.location.search)

export const tslState = reactive({
  /** The user has a Musixmatch ID. Until then the track shows Connect to Musixmatch. */
  musixmatchConnected: params.get('mxm') === 'connected',
  isRls: params.get('plan') === 'rls',
  /** Artists already paid for on an earlier order */
  activatedArtistIds: ['a3', 'a12'] as string[],
})

export const isTslActivated = (artistId: string) => tslState.activatedArtistIds.includes(artistId)

const trackArtistList = (t: BuilderTrack) => [...t.artists.primary, ...t.artists.featured, ...t.artists.remixer]

export const artistName = (t: BuilderTrack, id: string) =>
  trackArtistList(t).find(a => a.id === id)?.name ?? mockArtists.find(a => a.id === id)?.name ?? 'Artist'

/**
 * The artist a track's time-synced lyrics are tied to: the one the user picked (while
 * it is still on the track), otherwise any activated artist already on the track.
 * Null means the user still has to select one.
 */
export const tslArtistId = (t: BuilderTrack): string | null => {
  const onTrack = trackArtistList(t).map(a => a.id)
  if (t.timedLyricsArtistId && onTrack.includes(t.timedLyricsArtistId)) return t.timedLyricsArtistId
  return onTrack.find(isTslActivated) ?? null
}

/** Tracks with the option switched on in this order (not ones bought before) */
export const tslTracks = (tracks: BuilderTrack[]) => tracks.filter(t => t.timedLyrics && !t.timedLyricsPurchased)

/** Switched on, not RLS, and no artist to tie it to yet: the error state */
export const tslNeedsArtist = (t: BuilderTrack) =>
  t.timedLyrics && !t.timedLyricsPurchased && !tslState.isRls && tslArtistId(t) === null

export interface TslLine { label: string; price: number; detail: string }

/** What this release adds to the basket for time-synced lyrics */
export const tslOrderLines = (tracks: BuilderTrack[]): TslLine[] => {
  const on = tslTracks(tracks)
  if (!on.length) return []
  if (tslState.isRls) {
    return [{ label: 'Time-synced lyrics', price: 0, detail: on.map(t => t.title).join(', ') }]
  }
  // One charge per artist who isn't activated yet, however many tracks they cover
  const byArtist = new Map<string, { name: string; titles: string[] }>()
  for (const t of on) {
    const id = tslArtistId(t)
    if (!id || isTslActivated(id)) continue
    const entry = byArtist.get(id) ?? { name: artistName(t, id), titles: [] }
    entry.titles.push(t.title)
    byArtist.set(id, entry)
  }
  return [...byArtist.values()].map(a => ({
    label: `Time-synced lyrics: ${a.name}`,
    price: TIMED_LYRICS_PRICE,
    detail: a.titles.join(', '),
  }))
}
