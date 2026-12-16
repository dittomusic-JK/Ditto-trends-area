<template>
  <div>
    <h2 class="font-satoshi font-black tracking-[-0.03em] text-xl lg:text-2xl text-ditto-text mb-5">Select your stores</h2>

    <!-- Store Tiles -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
      <div
        v-for="store in storeList"
        :key="store.id"
        :class="[
          'rounded-xl transition-all',
          isStoreDisabled(store.id)
            ? 'bg-gray-50 opacity-50'
            : isSelected(store.id)
              ? 'bg-ditto-light-grey'
              : 'bg-ditto-light-grey/50 hover:bg-ditto-light-grey'
        ]"
      >
        <!-- Main row -->
        <button
          @click="handleStoreClick(store.id)"
          :disabled="isStoreDisabled(store.id)"
          class="w-full flex items-center gap-4 p-4 text-left"
          :class="isStoreDisabled(store.id) ? 'cursor-not-allowed' : ''"
        >
          <!-- Store Icon -->
          <img :src="store.logo" :alt="store.name" class="w-10 h-10 object-contain flex-shrink-0" />

          <!-- Name + Information tooltip -->
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-ditto-text">{{ store.name }}</p>
            <p v-if="isStoreDisabled(store.id)" class="text-xs text-ditto-subtext">{{ storeDisabledReason(store.id) }}</p>
            <span v-else class="relative inline-flex group/info" @click.stop>
              <span class="text-xs text-ditto-purple hover:underline cursor-help">More information</span>
              <span class="absolute left-0 top-full mt-1.5 w-60 p-2.5 bg-ditto-text text-white text-[11px] leading-relaxed rounded-lg opacity-0 invisible group-hover/info:opacity-100 group-hover/info:visible transition-all z-20 pointer-events-none normal-case font-normal">
                {{ store.info }}
              </span>
            </span>
          </div>

          <!-- Checkbox / Lock -->
          <div class="flex-shrink-0">
            <div v-if="isStoreDisabled(store.id)" class="w-6 h-6 flex items-center justify-center">
              <svg class="w-5 h-5 text-gray-300" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
              </svg>
            </div>
            <div v-else :class="[
              'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
              isSelected(store.id) ? 'bg-ditto-purple border-ditto-purple' : 'border-gray-300 bg-white'
            ]">
              <svg v-if="isSelected(store.id)" class="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <polyline points="20,6 9,17 4,12" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- Spotify: linked music release (set in the Details step) -->
    <div v-if="isSelected('spotify')" class="mb-8 rounded-xl border border-ditto-purple/20 bg-ditto-purple/5 overflow-hidden">
      <div class="p-5">
        <div class="flex items-center gap-2 mb-1">
          <img src="/img/spotify-icon.svg" alt="Spotify" class="w-5 h-5 object-contain" />
          <h3 class="text-sm font-semibold text-ditto-text">Linked Music Release</h3>
        </div>

        <!-- Linked -->
        <div v-if="selectedTrack && selectedRelease" class="mt-3 flex items-center gap-3 p-3 rounded-lg bg-white border border-ditto-purple/10">
          <img :src="selectedRelease.artwork" :alt="selectedRelease.title" class="w-11 h-11 rounded-lg object-cover flex-shrink-0" />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-ditto-text truncate">{{ selectedRelease.title }} &middot; {{ selectedTrack.title }}</p>
            <p class="text-xs text-ditto-subtext">{{ selectedRelease.artist }}</p>
          </div>
          <span class="text-[10px] font-medium text-success bg-success/10 px-2 py-0.5 rounded-full flex-shrink-0">Linked</span>
        </div>

        <!-- Not linked: an error, since the video can't go to Spotify without it -->
        <div v-else role="alert" class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ee404c]/30 bg-[#ee404c]/10 px-3.5 py-3">
          <div class="flex items-start gap-2 min-w-0">
            <svg class="w-4 h-4 text-[#d92121] flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/></svg>
            <p class="text-xs text-ditto-text leading-relaxed">
              <span class="font-semibold">Spotify needs a linked music release.</span> Link one in the Details step, or deselect Spotify to carry on without it.
            </p>
          </div>
          <button @click="emit('linkRelease')" class="flex-shrink-0 px-3.5 py-1.5 rounded-full border border-gray-200 bg-white text-xs font-medium text-ditto-text hover:border-ditto-purple hover:text-ditto-purple transition-colors">Link a release</button>
        </div>
      </div>
    </div>

    <!-- Price Band -->
    <div class="mb-6">
      <h3 class="text-sm font-semibold text-ditto-text mb-3">How much would you like to charge?</h3>

      <div class="flex items-center gap-3">
        <label
          v-for="option in priceBands"
          :key="option.id"
          :class="[
            'flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer',
            stores.priceBand === option.id
              ? 'bg-ditto-purple text-white'
              : 'bg-ditto-light-grey text-ditto-text hover:bg-gray-200'
          ]"
        >
          <input
            type="radio"
            name="priceBand"
            :value="option.id"
            :checked="stores.priceBand === option.id"
            @change="updateField('priceBand', option.id)"
            class="hidden"
          />
          {{ option.label }}
        </label>
      </div>
    </div>

    <!-- Spotify requires a linked release -->
    <div v-if="showSpotifyPrompt" class="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-[2px]" @click.self="showSpotifyPrompt = false">
      <div class="bg-white rounded-2xl shadow-2xl w-[420px] max-w-[90vw] p-6 text-center">
        <div class="w-12 h-12 mx-auto mb-3 rounded-full bg-ditto-purple/10 flex items-center justify-center">
          <img src="/img/spotify-icon.svg" alt="Spotify" class="w-6 h-6 object-contain" />
        </div>
        <h3 class="font-satoshi font-bold text-lg text-ditto-text tracking-[-0.03em] mb-1.5">Link a release for Spotify</h3>
        <p class="text-sm text-ditto-subtext mb-5">To distribute your video to Spotify, it needs to be linked to a music release. We'll take you back to the Details step to link one.</p>
        <div class="flex gap-2.5 justify-center">
          <button @click="showSpotifyPrompt = false" class="px-5 h-11 rounded-full border border-gray-200 text-sm text-ditto-text hover:bg-ditto-light-grey transition-colors">Not now</button>
          <button @click="goLinkRelease" class="px-5 h-11 rounded-full bg-ditto-purple text-white text-sm font-medium hover:bg-ditto-purple/90 transition-colors">Link a release</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { videoStores, spotifyMusicReleases, userHasSpotifyReleases } from '../../../data/videoMockData'

interface StoresData {
  selected: string[]
  priceBand: 'budget' | 'mid' | 'premium'
  spotifyReleaseId: string | null
  spotifyTrackId: string | null
}

const props = defineProps<{
  stores: StoresData
  isLyricVideo: boolean
}>()

const emit = defineEmits<{
  (e: 'update:stores', stores: StoresData): void
  (e: 'linkRelease'): void
}>()

const storeList = videoStores
const hasSpotifyReleases = userHasSpotifyReleases
const showSpotifyPrompt = ref(false)

const priceBands = [
  { id: 'budget', label: 'Budget' },
  { id: 'mid', label: 'Mid' },
  { id: 'premium', label: 'Premium' },
]

const isSelected = (id: string) => props.stores.selected.includes(id)

const isStoreDisabled = (id: string) => {
  if (id === 'spotify' && !hasSpotifyReleases) return true
  if (id === 'spotify' && props.isLyricVideo) return true
  return false
}

const storeDisabledReason = (id: string) => {
  if (id === 'spotify' && props.isLyricVideo) return 'Lyric videos are not eligible for Spotify'
  if (id === 'spotify' && !hasSpotifyReleases) return 'Requires a music release on Spotify'
  return ''
}

// If the video is marked as a lyric video, drop Spotify (and its link) automatically
watch(() => props.isLyricVideo, (isLyric) => {
  if (isLyric && isSelected('spotify')) {
    emit('update:stores', {
      ...props.stores,
      selected: props.stores.selected.filter(s => s !== 'spotify'),
      spotifyReleaseId: null,
      spotifyTrackId: null,
    })
  }
})

const handleStoreClick = (id: string) => {
  if (isStoreDisabled(id)) return
  // Spotify needs a linked release — prompt to link before selecting it.
  if (id === 'spotify' && !isSelected('spotify') && !props.stores.spotifyTrackId) {
    showSpotifyPrompt.value = true
    return
  }
  toggleStore(id)
}

// Select Spotify and send the user back to the Details step to link a release.
const goLinkRelease = () => {
  showSpotifyPrompt.value = false
  if (!isSelected('spotify')) toggleStore('spotify')
  emit('linkRelease')
}

const toggleStore = (id: string) => {
  const updated = { ...props.stores }
  if (isSelected(id)) {
    updated.selected = updated.selected.filter(s => s !== id)
    if (id === 'spotify') {
      updated.spotifyReleaseId = null
      updated.spotifyTrackId = null
    }
  } else {
    updated.selected = [...updated.selected, id]
  }
  emit('update:stores', updated)
}

const selectedRelease = computed(() =>
  spotifyMusicReleases.find(r => r.id === props.stores.spotifyReleaseId) || null
)

const selectedTrack = computed(() =>
  selectedRelease.value?.tracks.find(t => t.id === props.stores.spotifyTrackId) || null
)

const updateField = (key: keyof StoresData, value: any) => {
  emit('update:stores', { ...props.stores, [key]: value })
}

</script>
