<template>
  <!-- The video subscription as the account holds it: tile, what it covers, the price
       lines and who its Plan Artists are. Used on Your Account and on We are live. -->
  <div :class="wide ? 'grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6' : 'space-y-5'" data-testid="video-plan-summary">
    <div class="relative overflow-hidden rounded-2xl p-5 text-white video-tile min-h-[150px] flex flex-col justify-end">
      <span class="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/15 pointer-events-none"></span>
      <img src="/img/products/music-video-distro.svg" alt="" class="absolute top-4 right-4 h-9 w-auto opacity-90" />
      <span class="relative inline-flex self-start text-[10px] font-bold uppercase tracking-[0.14em] bg-[#E6FF3A] text-[#0a0a0a] px-2.5 py-1 rounded-full mb-2">Video plan</span>
      <p class="relative font-satoshi font-black text-3xl tracking-[-0.03em]">Video</p>
      <p class="relative text-xs text-white/70">£{{ price }}/year · renews {{ accountPlan.videoRenewsOn }}</p>
    </div>
    <div class="min-w-0">
      <p class="text-[15px] text-ditto-text leading-relaxed">Unlimited video releases for {{ accountPlan.videoSeats }} {{ accountPlan.videoSeats === 1 ? 'artist' : 'artists' }} on Spotify, Apple Music, VEVO, TIDAL and Amazon Music.</p>

      <dl class="mt-4 text-sm divide-y divide-gray-100 border-y border-gray-100">
        <div class="flex items-center justify-between gap-4 py-2.5">
          <dt class="text-ditto-subtext">Video plan, 1 Plan Artist included</dt>
          <dd class="font-semibold text-ditto-text">£{{ VIDEO_PLAN_PRICE }}</dd>
        </div>
        <div v-if="extras > 0" class="flex items-center justify-between gap-4 py-2.5">
          <dt class="text-ditto-subtext">Extra artists, {{ extras }} × £{{ VIDEO_EXTRA_ARTIST_PRICE }}</dt>
          <dd class="font-semibold text-ditto-text">£{{ extras * VIDEO_EXTRA_ARTIST_PRICE }}</dd>
        </div>
      </dl>

      <!-- Video Plan Artists: separate from the music plan's -->
      <div class="mt-4">
        <div class="flex items-center justify-between text-[15px] mb-2">
          <span class="font-semibold text-ditto-text">Video Plan Artists</span>
          <span class="text-ditto-subtext"><span class="font-semibold text-ditto-text">{{ used }}</span> of {{ accountPlan.videoSeats }} used</span>
        </div>
        <div class="flex gap-1.5 h-2.5">
          <span v-for="i in accountPlan.videoSeats" :key="i" class="flex-1 rounded-full" :class="i <= used ? 'bg-ditto-purple' : 'bg-ditto-light-grey'"></span>
        </div>
        <p v-if="artistNames" class="text-xs text-ditto-subtext mt-2">{{ artistNames }}</p>
        <p v-else class="text-xs text-ditto-subtext mt-2">No video Plan Artists yet. They are added when you check out a video release.</p>
      </div>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { accountPlan } from '../../data/accountPlan'
import { videoPlanPrice, VIDEO_PLAN_PRICE, VIDEO_EXTRA_ARTIST_PRICE } from '../../data/subscriptionMockData'
import { mockArtists } from '../../data/videoMockData'

defineProps<{
  /** Tile beside the details (Your Account) instead of stacked (We are live) */
  wide?: boolean
}>()

const price = computed(() => videoPlanPrice(accountPlan.videoSeats))
const extras = computed(() => Math.max(0, accountPlan.videoSeats - 1))
const used = computed(() => accountPlan.videoPlanArtistIds.length)
// Artists made in a builder session aren't in the mock list, so they show by count only
const artistNames = computed(() => {
  const names = accountPlan.videoPlanArtistIds.map(id => mockArtists.find(a => a.id === id)?.name).filter(Boolean)
  const unnamed = used.value - names.length
  return [...names, ...(unnamed > 0 ? [`${unnamed} new`] : [])].join(', ')
})
</script>

<style scoped>
.video-tile {
  background: radial-gradient(120% 140% at 0% 0%, #2b1a6b 0%, #16161d 55%, #0a0a0a 100%);
}
</style>
