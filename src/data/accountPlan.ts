// The account's live subscription for the prototype. The Subscription page's demo
// switcher writes here; anything gated on plan (video distribution) reads from it.
import { reactive } from 'vue'
import { subscriptionDemoStates, type Subscription, type SubscriptionDemoState } from './subscriptionMockData'

const clone = (sub: Subscription): Subscription => ({ ...sub, videoPlanArtistIds: [...sub.videoPlanArtistIds] })

// ?plan=starter|pro|proVideo|label5|label5Video picks the starting account
const param = new URLSearchParams(window.location.search).get('plan') as SubscriptionDemoState | null
const initial = param && param in subscriptionDemoStates ? param : 'label5'

export const accountPlan = reactive<Subscription>(clone(subscriptionDemoStates[initial]))

export const setAccountPlan = (sub: Subscription) => Object.assign(accountPlan, { videoRenewsOn: undefined, rls: false }, clone(sub))

/** Seats on the video subscription not yet taken by a video Plan Artist */
export const videoSeatsFree = () => Math.max(0, accountPlan.videoSeats - accountPlan.videoPlanArtistIds.length)
export const isVideoPlanArtist = (id: string) => accountPlan.videoPlanArtistIds.includes(id)

/** The latest video plan purchase, shown on the We are live screen */
export const lastVideoOrder = reactive({ orderDate: '', seats: 0, seatsBefore: 0 })
