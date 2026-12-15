<template>
  <!-- Shown after a subscription payment (BA-199 / BA-203). This is the video plan's
       version: what was bought, when it renews, and the way back to a waiting release. -->
  <div class="max-w-[1160px] mx-auto" data-testid="we-are-live">
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8 lg:gap-12 items-start">
      <div class="min-w-0">
        <h1 class="font-satoshi font-black text-3xl sm:text-4xl lg:text-[42px] tracking-[-0.03em] text-ditto-text">We are live!</h1>
        <p class="text-[15px] text-ditto-subtext leading-relaxed mt-4 max-w-xl">{{ intro }}</p>

        <dl class="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl px-4 py-3 bg-ditto-light-grey">
            <dt class="text-[11px] font-semibold uppercase tracking-wide text-ditto-subtext mb-1">Order date</dt>
            <dd class="text-sm font-bold text-ditto-text">{{ orderDate }}</dd>
          </div>
          <div class="rounded-xl px-4 py-3 bg-ditto-light-grey">
            <dt class="text-[11px] font-semibold uppercase tracking-wide text-ditto-subtext mb-1">Renewal amount</dt>
            <dd class="text-sm font-bold text-ditto-text">£{{ price.toFixed(2) }}</dd>
          </div>
          <div class="rounded-xl px-4 py-3 bg-ditto-light-grey">
            <dt class="text-[11px] font-semibold uppercase tracking-wide text-ditto-subtext mb-1">Renewal date</dt>
            <dd class="text-sm font-bold text-ditto-text">{{ accountPlan.videoRenewsOn }}</dd>
          </div>
        </dl>

        <!-- A release parked in the video builder: the way back to finish it (BA-203) -->
        <div v-if="session.draft" class="mt-6 rounded-2xl border border-ditto-purple/30 bg-ditto-purple/5 p-5 flex flex-wrap items-center justify-between gap-4" data-testid="back-to-release">
          <div class="min-w-0">
            <p class="text-[15px] font-semibold text-ditto-text">Your release is waiting</p>
            <p class="text-sm text-ditto-subtext mt-0.5">Go back to <strong class="text-ditto-text font-semibold">{{ session.draft.title || 'your video' }}</strong> and complete the release.</p>
          </div>
          <button class="px-6 py-2.5 rounded-full bg-ditto-purple btn-pop-purple text-white text-sm font-semibold hover:opacity-95 transition-opacity flex-shrink-0" @click="backToRelease">Back to release</button>
        </div>

        <div class="border-t border-gray-200 mt-8 pt-8">
          <h2 class="font-satoshi font-black text-2xl tracking-[-0.03em] text-ditto-text mb-5">What's next?</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button v-if="!session.draft" class="flex items-center gap-4 rounded-2xl border border-gray-200 p-5 text-left hover:border-ditto-purple transition-colors" @click="emit('create-video')">
              <img src="/img/products/music-video-distro-new.svg" alt="" class="h-10 w-auto flex-shrink-0" />
              <span class="text-[15px] font-semibold text-ditto-text">Create a new video release</span>
            </button>
            <button class="flex items-center gap-4 rounded-2xl border border-gray-200 p-5 text-left hover:border-ditto-purple transition-colors" @click="emit('navigate', 'artists')">
              <img src="/img/products/artists.svg" alt="" class="h-10 w-auto flex-shrink-0" />
              <span class="text-[15px] font-semibold text-ditto-text">Add an artist to your account</span>
            </button>
            <button v-if="session.draft" class="flex items-center gap-4 rounded-2xl border border-gray-200 p-5 text-left hover:border-ditto-purple transition-colors" @click="emit('navigate', 'account')">
              <img src="/img/products/account.svg" alt="" class="h-10 w-auto flex-shrink-0" />
              <span class="text-[15px] font-semibold text-ditto-text">See your plan in Your Account</span>
            </button>
          </div>
        </div>
      </div>

      <aside class="space-y-8">
        <div class="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 class="font-satoshi font-black tracking-[-0.03em] text-xl text-ditto-text mb-4">Your plan</h3>
          <VideoPlanSummary />
        </div>

        <div>
          <h3 class="font-satoshi font-bold text-base text-ditto-text mb-3">Need help?</h3>
          <ul class="space-y-2 text-sm">
            <li v-for="link in helpLinks" :key="link"><a href="https://support.dittomusic.com" target="_blank" rel="noreferrer" class="text-ditto-purple underline underline-offset-2 hover:opacity-80">{{ link }}</a></li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { accountPlan, lastVideoOrder } from '../../data/accountPlan'
import { videoPlanPrice } from '../../data/subscriptionMockData'
import { videoBuilderSession } from '../../data/videoBuilderSession'
import VideoPlanSummary from './VideoPlanSummary.vue'

const emit = defineEmits<{
  (e: 'navigate', section: string): void
  (e: 'create-video'): void
}>()

const session = videoBuilderSession

// Opened directly (?section=we-are-live) with no purchase behind it: show a one-artist plan
if (!accountPlan.videoAddon) {
  accountPlan.videoAddon = true
  accountPlan.videoSeats = 1
  const renewal = new Date()
  renewal.setFullYear(renewal.getFullYear() + 1)
  accountPlan.videoRenewsOn = renewal.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const orderDate = computed(() => lastVideoOrder.orderDate || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))
const price = computed(() => videoPlanPrice(accountPlan.videoSeats))

// A first purchase starts the plan; adding artists to an existing one updates it
const intro = computed(() =>
  lastVideoOrder.seatsBefore > 0
    ? `Your video subscription has been updated. It now covers ${accountPlan.videoSeats} video Plan Artists.`
    : 'Your video subscription has just started. Upload your music videos to the biggest platforms and make the most of our music industry tools.'
)

const helpLinks = [
  'What do I need to get started?',
  'Where can I release music videos?',
  'How do I add a video Plan Artist?',
  'How do I withdraw royalties?',
]

const backToRelease = () => {
  session.resume = true
  emit('navigate', 'videos')
}
</script>
