// Video Plan Artists in the video builder (BA-168 / BA-200 / BA-203).
// Music and video Plan Artists are separate: only video ones count here.
// A pre-plan artist is a Plan Artist for this release only, until checkout
// moves them onto the video subscription.
import { accountPlan, isVideoPlanArtist } from './accountPlan'

interface ArtistRef { id: string }

export interface VideoPlanArtistsSlice {
  primary: ArtistRef[]
  featured: ArtistRef[]
  remixer: ArtistRef[]
  /** Artists marked pre-plan on this release */
  prePlanIds?: string[]
  /** The one pre-plan artist the system picked itself (new and Ditto+ RLS users) */
  autoPrePlanId?: string | null
}

/** rls: no plan checks. subscriber: has a video subscription. new: no video subscription yet. */
export const videoUserMode = (): 'rls' | 'subscriber' | 'new' =>
  accountPlan.rls ? 'rls' : accountPlan.videoAddon ? 'subscriber' : 'new'

export const isVideoPlanOrPrePlan = (artists: VideoPlanArtistsSlice, id: string) =>
  isVideoPlanArtist(id) || (artists.prePlanIds ?? []).includes(id)

export const hasVideoPlanPrimary = (artists: VideoPlanArtistsSlice) =>
  artists.primary.some(a => isVideoPlanOrPrePlan(artists, a.id))

/**
 * Tidies the pre-plan marks after any change to the release's artists.
 * New and Ditto+ RLS users: when no primary artist is a video Plan Artist, the first
 * selected primary artist is marked pre-plan (one per release, re-picked on reorder).
 * Subscribers pick theirs in the Upgrade Artist popup, so nothing is marked for them here.
 */
export function settleVideoPrePlan<T extends VideoPlanArtistsSlice>(artists: T): T {
  const inRelease = new Set([...artists.primary, ...artists.featured, ...artists.remixer].map(a => a.id))
  let pre = (artists.prePlanIds ?? []).filter(id => inRelease.has(id) && !isVideoPlanArtist(id))
  let auto: string | null = null
  if (videoUserMode() !== 'subscriber') {
    pre = pre.filter(id => id !== artists.autoPrePlanId)
    const covered = artists.primary.some(a => isVideoPlanArtist(a.id) || pre.includes(a.id))
    if (!covered && artists.primary.length) {
      auto = artists.primary[0].id
      pre = [...pre, auto]
    }
  }
  return { ...artists, prePlanIds: pre, autoPrePlanId: auto }
}
