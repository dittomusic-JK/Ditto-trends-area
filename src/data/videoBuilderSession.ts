// Keeps a video release alive while the user leaves the builder to sort out their
// video subscription (BA-203), so "Back to release" lands them where they left off.
import { reactive } from 'vue'

export const videoBuilderSession = reactive({
  /** The builder's form and stage, parked when it unmounts mid-flow */
  draft: null as null | { formData: any; step: number; title: string },
  /** Videos section should reopen the builder on its next mount */
  resume: false,
  /** Why the user was sent to the subscription page; drives the box shown there */
  notice: null as null | 'new' | 'limit',
  /** Seats the release needs, so the subscription page can pre-fill the artist count */
  seatsNeeded: 0,
})
