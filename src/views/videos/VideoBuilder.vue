<template>
  <div class="min-h-screen bg-white">
    <!-- Step Navigation Bar -->
    <div class="sticky top-0 z-20 bg-white border-b border-gray-200">
      <div class="px-4 sm:px-6 lg:px-20">
        <!-- Top bar: back + title -->
        <div class="flex items-center justify-between py-3">
          <button @click="$emit('back')" class="flex items-center gap-1.5 text-sm text-ditto-subtext hover:text-ditto-text transition-colors">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Back to Videos
          </button>
          <p class="text-sm font-medium text-ditto-text truncate max-w-[200px] sm:max-w-none">{{ initialTitle || 'Untitled Video' }}</p>
        </div>
        <!-- Step tabs (Figma-matched flat style) -->
        <div class="flex items-stretch">
          <button
            v-for="(step, index) in steps"
            :key="step.id"
            @click="navigateToStep(index)"
            :class="[
              'flex-1 flex flex-col items-center gap-0.5 pb-3 pt-1 text-sm font-medium transition-all border-b-[3px] whitespace-nowrap',
              getStepClasses(index)
            ]"
          >
            <span class="flex items-center gap-1.5">
              <span :class="['text-lg font-bold leading-none', getStepNumberClasses(index)]">{{ index + 1 }}</span>
              <svg v-if="stepErrors[index]" class="w-3.5 h-3.5 text-warning -ml-1" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              <span>{{ step.label }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Step Content -->
    <div class="px-4 sm:px-6 lg:px-20 py-8 lg:py-10 max-w-6xl mx-auto">
      <!-- Step 1: Upload — each asset with its own content check alongside,
           video source full width beneath (folds the old Content Check stage in) -->
      <div v-if="currentStep === 0" class="space-y-10">
        <!-- Each block gets a quiet amber edge and one line once the user has tried to
             move on with it unfinished. Nothing shows before that. -->
        <div id="upload-video" :class="blockClass(needs.video)">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-16 items-start">
            <UploadVideoStep v-model:videoFile="formData.videoFile" />
            <CheckContentStep class="lg:pt-12" section="video" v-model:checks="formData.contentChecks" v-model:assetSource="formData.assetSource" :is-lyric-video="formData.metadata.isLyricVideo" />
          </div>
          <p v-if="needs.video" class="attention-note">{{ needs.video }}</p>
        </div>
        <div class="border-t border-gray-200"></div>
        <div id="upload-thumbnail" :class="blockClass(needs.thumbnail)">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-16 items-start">
            <UploadThumbnailStep
              v-model:thumbnailFile="formData.thumbnailFile"
              :video-file="formData.videoFile"
            />
            <CheckContentStep class="lg:pt-12" section="thumbnail" v-model:checks="formData.contentChecks" v-model:assetSource="formData.assetSource" :is-lyric-video="formData.metadata.isLyricVideo" />
          </div>
          <p v-if="needs.thumbnail" class="attention-note">{{ needs.thumbnail }}</p>
        </div>
        <div class="border-t border-gray-200"></div>
        <div id="upload-artwork" :class="blockClass(needs.artwork)">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-16 items-start">
            <UploadArtworkStep v-model:artworkFile="formData.artworkFile" />
            <CheckContentStep class="lg:pt-12" section="artwork" v-model:checks="formData.contentChecks" v-model:assetSource="formData.assetSource" :is-lyric-video="formData.metadata.isLyricVideo" />
          </div>
          <p v-if="needs.artwork" class="attention-note">{{ needs.artwork }}</p>
        </div>
        <div class="border-t border-gray-200"></div>
        <div id="upload-source" :class="blockClass(needs.source)">
          <CheckContentStep
            section="source"
            v-model:checks="formData.contentChecks"
            v-model:assetSource="formData.assetSource"
            :is-lyric-video="formData.metadata.isLyricVideo"
            :visited="uploadAttempted"
          />
        </div>
      </div>

      <div v-else-if="currentStep === 1" class="space-y-10">
        <LinkReleasePicker
          :release-id="formData.stores.spotifyReleaseId"
          :track-id="formData.stores.spotifyTrackId"
          :auto-open="openLinkPicker"
          @update:release-id="formData.stores.spotifyReleaseId = $event"
          @update:track-id="formData.stores.spotifyTrackId = $event"
          @copy-metadata="handleCopyMetadata"
          @auto-open-consumed="openLinkPicker = false"
        />
        <div class="border-t border-gray-200"></div>
        <VideoMetadataStep v-model:metadata="formData.metadata" />
        <div class="border-t border-gray-200"></div>
        <VideoArtistsStep v-model:artists="formData.artists" />
        <div class="border-t border-gray-200"></div>
        <VideoCreditsStep v-model:credits="formData.credits" />
      </div>

      <!-- Step 3: Stores -->
      <SelectStoresStep
        v-else-if="currentStep === 2"
        v-model:stores="formData.stores"
        :is-lyric-video="formData.metadata.isLyricVideo"
        @link-release="handleLinkReleaseRedirect"
        @manage-channels="$emit('manage-channels')"
      />

      <!-- Step 4: Schedule -->
      <PlanReleaseStep
        v-else-if="currentStep === 3"
        v-model:schedule="formData.schedule"
        :visited="visitedSteps.has(3)"
      />

      <!-- Step 5: Review -->
      <ReviewStep
        v-else-if="currentStep === 4"
        :form-data="formData"
        :step-errors="stepErrors"
        :asset-issues="assetIssues"
        @go-to-step="navigateToStep"
      />
    </div>

    <Toast :visible="toast.visible" :message="toast.message" type="warning" @close="toast.visible = false" />

    <!-- Prototype-only: the account's video subscription, and what the asset check found -->
    <div class="fixed bottom-[84px] left-4 z-30 flex flex-col items-start gap-1.5 max-w-[calc(100vw-2rem)]">
      <div v-if="currentStep === 4" class="flex items-center gap-1 bg-white border border-gray-200 rounded-full shadow-lg px-1.5 py-1 max-w-full overflow-x-auto whitespace-nowrap">
        <span class="text-[10px] font-semibold uppercase tracking-wide text-ditto-subtext px-1.5">Asset check</span>
        <button
          v-for="option in issueDemoOptions"
          :key="option.id"
          @click="issueDemo = option.id"
          class="px-2.5 py-1 text-[11px] font-medium rounded-full transition-colors"
          :class="issueDemo === option.id ? 'bg-ditto-text text-white dark:text-[#16161d]' : 'text-ditto-subtext hover:bg-ditto-light-grey'"
        >{{ option.label }}</button>
      </div>
      <div class="flex items-center gap-1 bg-white border border-gray-200 rounded-full shadow-lg px-1.5 py-1 max-w-full overflow-x-auto whitespace-nowrap">
        <span class="text-[10px] font-semibold uppercase tracking-wide text-ditto-subtext px-1.5">Demo</span>
        <button
          v-for="option in planDemoOptions"
          :key="option.id"
          @click="setPlanDemo(option.id)"
          class="px-2.5 py-1 text-[11px] font-medium rounded-full transition-colors"
          :class="planDemo === option.id ? 'bg-ditto-text text-white dark:text-[#16161d]' : 'text-ditto-subtext hover:bg-ditto-light-grey'"
        >{{ option.label }}</button>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <div class="sticky bottom-0 bg-white border-t border-gray-200 px-4 sm:px-6 lg:px-20 py-4">
      <div class="max-w-6xl mx-auto flex items-center justify-center gap-4">
        <button
          v-if="canGoBack"
          @click="handleBack"
          class="px-8 py-2.5 text-sm font-medium rounded-full border border-gray-200 text-ditto-text hover:bg-ditto-light-grey transition-colors"
        >Back</button>
        <button
          v-if="currentStep < 4"
          @click="handleNext"
          class="px-8 py-2.5 bg-ditto-purple text-white text-sm font-medium rounded-full hover:bg-ditto-purple/90 transition-colors"
        >Next</button>
        <button
          v-if="currentStep === 4"
          @click="handleComplete"
          :disabled="hasAnyErrors"
          :class="[
            'px-8 py-2.5 text-sm font-medium rounded-full transition-all',
            !hasAnyErrors
              ? 'bg-ditto-purple text-white hover:bg-ditto-purple/90'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          ]"
        >Complete Release</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { mockArtists } from '../../data/videoMockData'
import type { SpotifyTrack, CreditCategory } from '../../data/videoMockData'
import Toast from '../../components/ui/Toast.vue'
import { useBasketStore } from '../../composables/useBasketStore'
import { accountPlan, videoSeatsFree } from '../../data/accountPlan'
import { VIDEO_MAX_ARTISTS } from '../../data/subscriptionMockData'
import { videoBuilderSession } from '../../data/videoBuilderSession'
import { settleVideoPrePlan, videoUserMode, hasVideoPlanPrimary } from '../../data/videoPlanArtists'
import type { AssetIssue } from './steps/ReviewStep.vue'

import UploadVideoStep from './steps/UploadVideoStep.vue'
import UploadThumbnailStep from './steps/UploadThumbnailStep.vue'
import UploadArtworkStep from './steps/UploadArtworkStep.vue'
import LinkReleasePicker from './steps/LinkReleasePicker.vue'
import CheckContentStep from './steps/CheckContentStep.vue'
import VideoMetadataStep from './steps/VideoMetadataStep.vue'
import VideoArtistsStep from './steps/VideoArtistsStep.vue'
import VideoCreditsStep from './steps/VideoCreditsStep.vue'
import PlanReleaseStep from './steps/PlanReleaseStep.vue'
import SelectStoresStep from './steps/SelectStoresStep.vue'
import ReviewStep from './steps/ReviewStep.vue'

const props = defineProps<{
  initialTitle: string
  /** Open on a given step (the VEVO channels catalogue lands on Select Stores) */
  startStep?: number
  /** Store to tick on open, e.g. 'vevo' from "Create a channel" */
  preselectStore?: string
}>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'manage-channels'): void
  (e: 'navigate', section: string): void
}>()

// A release parked while the user sorted out their video subscription (BA-203)
const parked = videoBuilderSession.resume ? videoBuilderSession.draft : null
videoBuilderSession.draft = null
videoBuilderSession.resume = false

const currentStep = ref(parked?.step ?? props.startStep ?? 0)

// Steps the user has moved on from — required errors only show after that
// (fields validate on leaving, not while the step is first being filled in).
const visitedSteps = reactive(new Set<number>())

const steps = [
  { id: 'upload', label: 'Upload' },
  { id: 'details', label: 'Details' },
  { id: 'stores', label: 'Stores' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'review', label: 'Review' },
]

const currentYear = new Date().getFullYear()

const freshForm = reactive({
  videoFile: null as File | null,
  thumbnailFile: null as File | null,
  artworkFile: null as File | null,
  contentChecks: {
    video: false,
    thumbnail: false,
    artwork: false,
    noLyrics: false,
  },
  assetSource: {
    type: '' as '' | 'original' | 'licensed',
    // Original
    ownershipConfirmed: false,
    // Licensed
    licenseHolder: '',
    licenseValidUntil: '',
    licenseTerritory: 'global' as 'global' | 'selected',
    licenseDocuments: [] as File[],
    licenseConfirmed: false,
  },
  metadata: {
    title: props.initialTitle || '',
    copyrightHolder: '',
    copyrightYear: currentYear,
    pCopyrightHolder: '',
    productionYear: currentYear,
    recordLabel: 'Independent',
    primaryGenre: '',
    secondaryGenre: '',
    language: 'English',
    isrc: '',
    isLyricVideo: false,
    isExplicit: false,
    is18Plus: false,
    videoType: 'official' as 'official' | 'live',
    description: '',
    aiTransparency: false,
  },
  artists: {
    primary: [] as { id: string; name: string; initials: string }[],
    featured: [] as { id: string; name: string; initials: string }[],
    remixer: [] as { id: string; name: string; initials: string }[],
    showFeatured: false,
    showRemixer: false,
    // Artists marked pre-plan on this release (see data/videoPlanArtists.ts)
    prePlanIds: [] as string[],
    autoPrePlanId: null as string | null,
  },
  credits: [
    { id: 'c1', category: 'composer', name: '', role: 'Composer' },
    { id: 'c2', category: 'songwriter', name: '', role: '' },
    { id: 'c3', category: 'production', name: '', role: '' },
    { id: 'c4', category: 'performer', name: '', role: '' },
  ] as { id: string; category: CreditCategory; name: string; role: string }[],
  schedule: {
    releaseDate: null as Date | null,
    timedRelease: false,
    releaseTime: { hour: '', minute: '', zone: '' },
    countryRestrictions: false,
    restrictedCountries: [] as string[],
    hasOriginalDate: false,
    originalReleaseDate: null as Date | null,
  },
  stores: {
    selected: [] as string[],
    vevoHasChannel: null as boolean | null,
    vevoChannelName: '',
    vevoBiography: '',
    vevoArtistImage: null as File | null,
    vevoBanner: null as File | null,
    priceBand: 'mid' as 'budget' | 'mid' | 'premium',
    spotifyReleaseId: null as string | null,
    spotifyTrackId: null as string | null,
  },
})
const formData: typeof freshForm = parked?.formData ?? freshForm

// The account's only video Plan Artist starts as the primary artist (BA-168)
if (!parked && accountPlan.videoPlanArtistIds.length === 1) {
  const only = mockArtists.find(a => a.id === accountPlan.videoPlanArtistIds[0])
  if (only) formData.artists.primary = [{ id: only.id, name: only.name, initials: only.initials }]
}

// Step validation
const validateStep = (stepIndex: number): boolean => {
  switch (stepIndex) {
    case 0:
      return formData.videoFile !== null &&
        formData.thumbnailFile !== null &&
        formData.artworkFile !== null &&
        formData.contentChecks.video &&
        formData.contentChecks.thumbnail &&
        formData.contentChecks.artwork &&
        (!formData.metadata.isLyricVideo || formData.contentChecks.noLyrics) &&
        formData.assetSource.type !== '' &&
        // Licensed content needs the licensor and at least one licence document
        (formData.assetSource.type !== 'licensed' ||
          (formData.assetSource.licenseHolder.trim() !== '' && formData.assetSource.licenseDocuments.length > 0))
    case 1:
      return formData.metadata.title.length > 0 &&
        formData.metadata.copyrightHolder.length >= 2 &&
        formData.metadata.pCopyrightHolder.length >= 2 &&
        formData.metadata.primaryGenre.length > 0 &&
        formData.artists.primary.length > 0 &&
        // A video Plan Artist (or pre-plan) among the primaries. Ditto+ RLS: any primary artist.
        (videoUserMode() === 'rls' || hasVideoPlanPrimary(formData.artists)) &&
        formData.credits.slice(0, 4).every(c => c.name.trim() !== '' && (c.category === 'composer' || c.role !== ''))
    case 2: {
      if (formData.stores.selected.length === 0) return false
      // Spotify needs a linked music release (linked on the Details step)
      if (formData.stores.selected.includes('spotify') && !(formData.stores.spotifyReleaseId && formData.stores.spotifyTrackId)) return false
      // VEVO: an existing channel needs its name; a new one needs an alphanumeric
      // channel name that stays within 20 characters once "VEVO" is appended
      if (!formData.stores.selected.includes('vevo')) return true
      const st = formData.stores
      if (st.vevoHasChannel === null) return false
      const name = st.vevoChannelName.trim()
      if (st.vevoHasChannel === true) return name.length > 0
      if (!/^[A-Za-z0-9]+$/.test(name)) return false
      return (name.replace(/vevo$/i, '') + 'VEVO').length <= 20
    }
    case 3:
      return formData.schedule.releaseDate !== null
    case 4:
      return !hasAnyErrors.value
    default:
      return false
  }
}

const stepErrors = computed(() => {
  return steps.map((_, i) => {
    if (i === currentStep.value) return false
    // Only show errors for steps that have been visited or are before current
    if (i >= currentStep.value) return false
    return !validateStep(i)
  })
})

const isStepComplete = (index: number): boolean => {
  return validateStep(index)
}

const hasAnyErrors = computed(() => {
  return [0, 1, 2, 3].some(i => !validateStep(i))
})

const getStepClasses = (index: number): string => {
  if (index === currentStep.value) return 'border-ditto-purple text-ditto-text'
  if (stepErrors.value[index]) return 'border-warning text-warning'
  if (isStepComplete(index)) return 'border-ditto-purple text-ditto-text'
  return 'border-transparent text-ditto-subtext'
}

const getStepNumberClasses = (index: number): string => {
  if (index === currentStep.value) return 'text-ditto-purple'
  if (stepErrors.value[index]) return 'text-warning'
  if (isStepComplete(index)) return 'text-ditto-purple'
  return 'text-ditto-subtext/60'
}

const canGoBack = computed(() => currentStep.value > 0)

if (props.preselectStore && !formData.stores.selected.includes(props.preselectStore)) {
  formData.stores.selected.push(props.preselectStore)
}

const navigateToStep = (index: number) => {
  visitedSteps.add(currentStep.value)
  currentStep.value = index
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Sent back from Stores to link a release for Spotify — jump to Details with
// the link picker already open.
const openLinkPicker = ref(false)
const handleLinkReleaseRedirect = () => {
  openLinkPicker.value = true
  navigateToStep(1)
}

const handleBack = () => {
  if (currentStep.value > 0) {
    visitedSteps.add(currentStep.value)
    currentStep.value--
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// ── Upload step: attention, not errors ──
// Set the first time Next is pressed with something unfinished, or when the user comes
// back to the step with gaps. Until then the page shows nothing extra.
const uploadAttempted = ref(false)
const needs = computed(() => {
  if (!uploadAttempted.value) return { video: '', thumbnail: '', artwork: '', source: '' }
  const line = (missing: boolean, unconfirmed: boolean, what: string) =>
    missing && unconfirmed ? `Add your ${what} and confirm the requirements to continue`
      : missing ? `Add your ${what} to continue`
      : unconfirmed ? 'Confirm the requirements to continue'
      : ''
  return {
    video: line(!formData.videoFile, !formData.contentChecks.video || (formData.metadata.isLyricVideo && !formData.contentChecks.noLyrics), 'video'),
    thumbnail: line(!formData.thumbnailFile, !formData.contentChecks.thumbnail, 'thumbnail'),
    artwork: line(!formData.artworkFile, !formData.contentChecks.artwork, 'artwork'),
    source: !formData.assetSource.type ? 'Choose how your video was made'
      : formData.assetSource.type === 'licensed' && (!formData.assetSource.licenseHolder.trim() || !formData.assetSource.licenseDocuments.length) ? 'licensed'
      : '',
  }
})
const blockClass = (need: string) => need ? 'attention' : ''
const scrollToFirstGap = () => {
  const order: (keyof typeof needs.value)[] = ['video', 'thumbnail', 'artwork', 'source']
  const first = order.find(k => needs.value[k])
  if (!first) return
  nextTick(() => document.getElementById(`upload-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

const handleNext = () => {
  if (currentStep.value === 0 && !validateStep(0)) {
    uploadAttempted.value = true
    scrollToFirstGap()
    return
  }
  if (currentStep.value < 4) {
    visitedSteps.add(currentStep.value)
    currentStep.value++
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// Coming back to Upload with gaps lands you on the first one
watch(currentStep, (step, prev) => {
  if (step === 0 && prev !== 0 && !validateStep(0)) {
    uploadAttempted.value = true
    setTimeout(scrollToFirstGap, 250)
  }
})

const handleCopyMetadata = (track: SpotifyTrack) => {
  // Copy metadata from selected Spotify track
  formData.metadata.copyrightHolder = track.copyrightHolder
  formData.metadata.copyrightYear = track.copyrightYear
  formData.metadata.pCopyrightHolder = track.pCopyrightHolder
  formData.metadata.productionYear = track.productionYear
  formData.metadata.primaryGenre = track.primaryGenre
  formData.metadata.secondaryGenre = track.secondaryGenre
  formData.metadata.language = track.language
  formData.metadata.recordLabel = track.recordLabel
  // ISRC intentionally NOT copied — the video needs its own unique code

  // Copy artists
  formData.artists = settleVideoPrePlan({
    ...formData.artists,
    primary: track.primaryArtists.map(a => ({ ...a })),
    featured: track.featuredArtists.map(a => ({ ...a })),
    showFeatured: formData.artists.showFeatured || track.featuredArtists.length > 0,
  })

  // Copy track credits — these live on the release metadata too
  const c = track.credits
  formData.credits = [
    { id: 'c1', category: 'composer' as CreditCategory, name: c.composer, role: 'Composer' },
    { id: 'c2', category: 'songwriter' as CreditCategory, name: c.songwriter.name, role: c.songwriter.role },
    { id: 'c3', category: 'production' as CreditCategory, name: c.production.name, role: c.production.role },
    { id: 'c4', category: 'performer' as CreditCategory, name: c.performer.name, role: c.performer.role },
    ...(c.additional ?? []).map((a, i) => ({
      id: `c${5 + i}`, category: 'additional' as CreditCategory, name: a.name, role: a.role,
    })),
  ]
}

// ── Complete Release (BA-172 / BA-203) ──
const { addRelease } = useBasketStore()
const toast = reactive({ visible: false, message: '' })
let toastTimer: ReturnType<typeof setTimeout> | undefined
const showToast = (message: string) => {
  toast.message = message
  toast.visible = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.visible = false }, 5000)
}

const ordinal = (n: number) => {
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`
  return `${n}${['th', 'st', 'nd', 'rd'][Math.min(n % 10, 4)] ?? 'th'}`
}
const basketDate = (d: Date) =>
  `${d.toLocaleDateString('en-GB', { month: 'long' })} ${ordinal(d.getDate())}, ${d.getFullYear()}`

// Parks the release and sends the user to the subscription page; "Back to release" brings them back here
const leaveForSubscription = (notice: 'new' | 'limit', seatsNeeded: number) => {
  videoBuilderSession.draft = { formData, step: 4, title: props.initialTitle }
  videoBuilderSession.resume = false
  videoBuilderSession.notice = notice
  videoBuilderSession.seatsNeeded = seatsNeeded
  emit('navigate', 'subscriptions')
}

const handleComplete = () => {
  if (hasAnyErrors.value) return

  // Pre-plan artists have to fit the video subscription before the release can go to the basket
  const mode = videoUserMode()
  const prePlan = formData.artists.prePlanIds.length
  if (mode === 'new') return leaveForSubscription('new', Math.max(1, prePlan))
  if (mode === 'subscriber' && prePlan > videoSeatsFree()) {
    const total = accountPlan.videoPlanArtistIds.length + prePlan
    if (total > VIDEO_MAX_ARTISTS) {
      showToast('You cannot add more than 40 Plan Artists to your account. Please contact support to add more artists.')
      return
    }
    return leaveForSubscription('limit', total)
  }

  addRelease({
    release: {
      id: 'vid-builder-1',
      kind: 'video',
      title: formData.metadata.title || 'Untitled Video',
      releaseType: 'Video',
      releaseDate: formData.schedule.releaseDate ? basketDate(formData.schedule.releaseDate) : 'TBC',
      // Left un-revoked on purpose: the basket and order confirmation keep showing it
      artwork: formData.thumbnailFile ? URL.createObjectURL(formData.thumbnailFile) : undefined,
      isFree: true,
      videoPrePlanArtistIds: mode === 'rls' ? [] : [...formData.artists.prePlanIds],
    },
    services: [],
  })
  emit('navigate', 'basket')
}

// ── Prototype demo switches ──
type PlanDemo = 'none' | 'free' | 'full' | 'rls'
const planDemoOptions: { id: PlanDemo; label: string }[] = [
  { id: 'none', label: 'No video plan' },
  { id: 'free', label: 'Video plan, place free' },
  { id: 'full', label: 'Video plan, full' },
  { id: 'rls', label: 'Ditto+ RLS' },
]
const planDemo = computed<PlanDemo | null>(() => {
  if (accountPlan.rls) return 'rls'
  if (!accountPlan.videoAddon) return 'none'
  return videoSeatsFree() > 0 ? 'free' : 'full'
})
const setPlanDemo = (id: PlanDemo) => {
  accountPlan.rls = id === 'rls'
  accountPlan.videoAddon = id === 'free' || id === 'full'
  accountPlan.videoSeats = id === 'free' ? 2 : id === 'full' ? 1 : 0
  accountPlan.videoPlanArtistIds = accountPlan.videoAddon ? ['a1'] : []
  accountPlan.videoRenewsOn = accountPlan.videoAddon ? '2 Nov 2027' : undefined
  formData.artists = settleVideoPrePlan(formData.artists)
}

// What the stage 1 check for unwanted elements found (BA-173); wording from the spec
type IssueDemo = 'none' | 'one' | 'several'
const issueDemoOptions: { id: IssueDemo; label: string }[] = [
  { id: 'none', label: 'No issues' },
  { id: 'one', label: '1 issue' },
  { id: 'several', label: '4 issues' },
]
const issueDemo = ref<IssueDemo>('several')
const demoIssues: AssetIssue[] = [
  { asset: 'thumbnail', message: 'Your thumbnail contains social media or music store logos.' },
  { asset: 'video', message: 'Your video contains web addresses or URLs.' },
  { asset: 'video', message: 'Your video features QR codes.' },
  { asset: 'artwork', message: 'Your artwork features references to pricing or sale promotions.' },
]
const assetIssues = computed(() => issueDemo.value === 'none' ? [] : issueDemo.value === 'one' ? demoIssues.slice(0, 1) : demoIssues)
</script>

<style scoped>
/* Unfinished block after an attempt: a warm edge and a faint tint, no red */
.attention {
  position: relative;
  margin-left: -1.25rem;
  padding: 1rem 1.25rem 1rem 1.25rem;
  border-left: 3px solid #f5b400;
  border-radius: 0 1rem 1rem 0;
  background: rgba(245, 180, 0, 0.05);
  scroll-margin-top: 7rem;
  transition: background-color 0.3s ease, border-color 0.3s ease;
}
.attention-note {
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  color: #92400e;
}
</style>
