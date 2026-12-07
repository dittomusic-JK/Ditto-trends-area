<!--
  Select artist for time-synced lyrics (BA-179). Same shell, search and avatar tiles as
  the "Your Artists" picker in the shared artists step. One artist at a time.
  Activated artists come first, then everyone else alphabetically.
-->
<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-[2px]" @click.self="emit('close')">
    <div role="dialog" aria-modal="true" aria-labelledby="tsl-artist-title" class="bg-white rounded-2xl shadow-2xl w-[460px] max-w-[90vw] max-h-[92vh] overflow-y-auto flex flex-col gap-4 p-6">
      <div class="flex items-start justify-between gap-4">
        <h3 id="tsl-artist-title" class="font-bold text-[22px] text-ditto-text tracking-[-0.03em] leading-tight">Select artist</h3>
        <button @click="emit('close')" aria-label="Close" class="text-ditto-subtext hover:text-ditto-text p-1 -m-1 rounded-md transition-colors flex-shrink-0">
          <svg class="w-[18px] h-[18px]" viewBox="0 0 18 18" fill="none"><path d="M2 2L16 16M16 2L2 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
      </div>

      <!-- Copy: draft, to be confirmed by Mark (TBD in the spec) -->
      <p class="text-sm text-ditto-text -mt-2">
        Time-synced lyrics have a one-time cost of £{{ TIMED_LYRICS_PRICE }} per artist. After that, they're free on every future release with this artist.
      </p>

      <div class="relative">
        <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ditto-subtext pointer-events-none" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.5"/><path d="M11 11L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        <input v-model="query" type="text" placeholder="Search artists…" class="w-full h-10 rounded-full border border-gray-300 pl-9 pr-9 text-sm text-ditto-text focus:outline-none focus:border-ditto-purple focus:ring-2 focus:ring-ditto-purple/10 transition-all" />
        <button v-if="query" @click="query = ''" aria-label="Clear search" class="absolute right-2.5 top-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-ditto-light-grey flex items-center justify-center text-ditto-subtext hover:text-ditto-text">
          <svg class="w-2.5 h-2.5" viewBox="0 0 10 10" fill="none"><path d="M1 1L9 9M9 1L1 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
      </div>

      <div class="grid grid-cols-3 sm:grid-cols-4 gap-x-3 gap-y-4 max-h-[320px] overflow-y-auto py-1 px-0.5 -mx-0.5 scrollbar-thin">
        <button
          v-for="artist in filtered"
          :key="artist.id"
          type="button"
          :aria-pressed="selected === artist.id"
          @click="selected = selected === artist.id ? null : artist.id"
          class="flex flex-col items-center gap-1.5 group"
        >
          <div
            class="relative w-[84px] h-[84px] rounded-full flex items-center justify-center text-white font-bold text-[30px] tracking-[-0.03em] transition-all group-hover:-translate-y-0.5"
            :style="{ backgroundColor: artist.color }"
            :class="selected === artist.id ? 'ring-[3px] ring-[#2680eb]' : ''"
          >
            {{ artist.initials.charAt(0) }}
            <span v-if="selected === artist.id" class="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#2680eb] ring-2 ring-white flex items-center justify-center">
              <svg class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
          </div>
          <span class="text-[13px] text-center leading-tight max-w-[92px] break-words" :class="selected === artist.id ? 'font-semibold' : ''">{{ artist.name }}</span>
          <span class="flex flex-wrap items-center justify-center gap-1">
            <span v-if="isTslActivated(artist.id)" class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e6fbf1] text-[#0f8a4f]">Unlocked</span>
            <span v-if="artist.plan" class="bg-[#2680eb] text-white text-[10px] font-medium px-2 py-0.5 rounded-sm">Plan</span>
          </span>
        </button>

        <div v-if="filtered.length === 0" class="col-span-full text-center py-7 text-sm text-ditto-subtext">
          No artists match <strong class="text-ditto-text font-semibold">"{{ query }}"</strong>
        </div>
      </div>

      <!-- What confirming will do, in one line -->
      <p class="text-xs text-ditto-subtext min-h-[32px]">
        <template v-if="!selectedArtist">Select one artist to continue.</template>
        <template v-else>
          <template v-if="isTslActivated(selectedArtist.id)">
            <strong class="text-ditto-text font-semibold">{{ selectedArtist.name }}</strong>
            already has time-synced lyrics unlocked, so there's nothing to pay.
          </template>
          <template v-else>
            Time-synced lyrics for
            <strong class="text-ditto-text font-semibold">{{ selectedArtist.name }}</strong>
            will be added to your order for £{{ TIMED_LYRICS_PRICE }}.
          </template>
          <template v-if="!onTrack(selectedArtist.id)">They'll also be added to this track as a primary artist.</template>
        </template>
      </p>

      <div class="flex justify-center">
        <button
          @click="confirm"
          :disabled="!selected"
          :class="[
            'h-[52px] px-9 min-w-[200px] rounded-full text-[15px] font-medium transition-all',
            selected ? 'bg-ditto-purple text-white hover:opacity-95 active:translate-y-px' : 'bg-gray-300/60 text-gray-400 cursor-not-allowed'
          ]"
        >Confirm</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { mockArtists } from '../../../../data/videoMockData'
import { TIMED_LYRICS_PRICE } from '../../../../data/releaseBuilderMockData'
import type { BuilderTrack } from '../../../../data/releaseBuilderMockData'
import { isTslActivated } from '../../../../data/timedLyrics'

interface PickerArtist { id: string; name: string; initials: string; plan: boolean; color: string }

const props = defineProps<{ track: BuilderTrack; current: string | null }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'confirm', artist: { id: string; name: string; initials: string }): void
}>()

const query = ref('')
const selected = ref<string | null>(props.current)

const trackArtists = computed(() => [...props.track.artists.primary, ...props.track.artists.featured, ...props.track.artists.remixer])
const onTrack = (id: string) => trackArtists.value.some(a => a.id === id)

// All the user's artists, plus any added to this track during the session
const artists = computed((): PickerArtist[] => {
  const list: PickerArtist[] = mockArtists.map(a => ({ ...a }))
  for (const a of trackArtists.value) {
    if (!list.some(l => l.id === a.id)) list.push({ ...a, plan: false, color: '#5f1fff' })
  }
  return list.sort((a, b) =>
    Number(isTslActivated(b.id)) - Number(isTslActivated(a.id)) || a.name.localeCompare(b.name)
  )
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? artists.value.filter(a => a.name.toLowerCase().includes(q)) : artists.value
})

const selectedArtist = computed(() => artists.value.find(a => a.id === selected.value) ?? null)

const confirm = () => {
  const a = selectedArtist.value
  if (a) emit('confirm', { id: a.id, name: a.name, initials: a.initials })
}
</script>
