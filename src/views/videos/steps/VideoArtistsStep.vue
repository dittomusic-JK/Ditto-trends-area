<template>
  <div>
    <template v-if="!compact">
      <h2 class="font-satoshi font-black tracking-[-0.03em] text-xl lg:text-2xl text-ditto-text mb-2">Artists</h2>
      <p class="text-sm text-ditto-subtext mb-6">Add the artists involved in this {{ context ?? 'video' }} release.</p>
    </template>

    <!-- Primary Artists -->
    <div class="mb-6">
      <h3 class="font-satoshi font-bold text-base text-ditto-text mb-4">Primary Artists</h3>
      <div class="flex flex-wrap items-start gap-5">
        <div
          v-for="artist in artists.primary"
          :key="artist.id"
          class="flex flex-col items-center gap-2 w-[72px] group"
        >
          <div class="relative">
            <div
              class="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl tracking-[-0.03em]"
              :style="{ backgroundColor: colorFor(artist.id) }"
            >
              {{ artist.initials.charAt(0) }}
            </div>
            <span v-if="showPlanLabel(artist.id)" class="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium leading-none py-1 rounded-sm whitespace-nowrap" :class="isVideo ? 'px-1 tracking-[-0.01em] bg-[#8640f4] text-white' : 'px-2 bg-[#2680eb] text-white'">{{ planLabel }}</span>
            <button
              v-if="!isVideo || artists.primary.length > 1"
              @click="removeArtist('primary', artist.id)"
              class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-ditto-subtext hover:text-error opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Remove artist"
            >
              <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <span class="text-[13px] text-ditto-text text-center leading-tight w-full truncate">{{ artist.name }}</span>
        </div>

        <button
          v-if="artists.primary.length < 4"
          @click="openArtistModal('primary')"
          class="flex flex-col items-center gap-2 w-[72px] group"
        >
          <div class="w-16 h-16 rounded-full bg-ditto-light-grey border-2 border-[#c89bff] flex items-center justify-center group-hover:bg-[#c89bff]/20 transition-colors">
            <img src="/img/suite/add-artist.svg" alt="" class="h-8 w-auto" />
          </div>
          <span class="text-[13px] text-ditto-purple text-center leading-tight">{{ artists.primary.length ? '+ Add More Artists' : 'Add Artists' }}</span>
        </button>
      </div>
      <!-- Video builder: a video Plan Artist (or pre-plan) is needed among the primaries -->
      <p v-if="planArtistMissing" class="text-xs text-error mt-3">Please select at least one Plan Artist.</p>
    </div>

    <!-- Featured Artists Toggle -->
    <div class="border-t border-gray-200 pt-5 mb-5">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm text-ditto-text">Would you like to add any Featured artists?</span>
        <button
          @click="toggleSection('showFeatured')"
          :class="[
            'w-[51px] h-[31px] rounded-full relative transition-colors flex-shrink-0',
            artists.showFeatured ? 'bg-[#34c759]' : 'bg-[#e9e9eb]'
          ]"
        >
          <span :class="[
            'absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-md transition-transform',
            artists.showFeatured ? 'translate-x-[20px]' : 'translate-x-0'
          ]"></span>
        </button>
      </div>

      <div v-if="artists.showFeatured" class="ml-0">
        <h3 class="font-satoshi font-bold text-base text-ditto-text mb-4">Featured Artists</h3>
        <div class="flex flex-wrap items-start gap-5">
          <div
            v-for="artist in artists.featured"
            :key="artist.id"
            class="flex flex-col items-center gap-2 w-[72px] group"
          >
            <div class="relative">
              <div
                class="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl tracking-[-0.03em]"
                :style="{ backgroundColor: colorFor(artist.id) }"
              >
                {{ artist.initials.charAt(0) }}
              </div>
              <span v-if="showPlanLabel(artist.id)" class="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium leading-none py-1 rounded-sm whitespace-nowrap" :class="isVideo ? 'px-1 tracking-[-0.01em] bg-[#8640f4] text-white' : 'px-2 bg-[#2680eb] text-white'">{{ planLabel }}</span>
              <button
                @click="removeArtist('featured', artist.id)"
                class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-ditto-subtext hover:text-error opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove artist"
              >
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <span class="text-[13px] text-ditto-text text-center leading-tight w-full truncate">{{ artist.name }}</span>
          </div>

          <button
            v-if="artists.featured.length < 10"
            @click="openArtistModal('featured')"
            class="flex flex-col items-center gap-2 w-[72px] group"
          >
            <div class="w-16 h-16 rounded-full bg-ditto-light-grey border-2 border-[#c89bff] flex items-center justify-center group-hover:bg-[#c89bff]/20 transition-colors">
              <img src="/img/suite/add-artist.svg" alt="" class="h-8 w-auto" />
            </div>
            <span class="text-[13px] text-ditto-purple text-center leading-tight">{{ artists.featured.length ? '+ Add More Artists' : 'Add Artists' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Remixer Artists Toggle -->
    <div class="border-t border-gray-200 pt-5">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm text-ditto-text">Would you like to add any Remix artists?</span>
        <button
          @click="toggleSection('showRemixer')"
          :class="[
            'w-[51px] h-[31px] rounded-full relative transition-colors flex-shrink-0',
            artists.showRemixer ? 'bg-[#34c759]' : 'bg-[#e9e9eb]'
          ]"
        >
          <span :class="[
            'absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-md transition-transform',
            artists.showRemixer ? 'translate-x-[20px]' : 'translate-x-0'
          ]"></span>
        </button>
      </div>

      <div v-if="artists.showRemixer" class="ml-0">
        <h3 class="font-satoshi font-bold text-base text-ditto-text mb-4">Remixer Artists</h3>
        <div class="flex flex-wrap items-start gap-5">
          <div
            v-for="artist in artists.remixer"
            :key="artist.id"
            class="flex flex-col items-center gap-2 w-[72px] group"
          >
            <div class="relative">
              <div
                class="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl tracking-[-0.03em]"
                :style="{ backgroundColor: colorFor(artist.id) }"
              >
                {{ artist.initials.charAt(0) }}
              </div>
              <span v-if="showPlanLabel(artist.id)" class="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium leading-none py-1 rounded-sm whitespace-nowrap" :class="isVideo ? 'px-1 tracking-[-0.01em] bg-[#8640f4] text-white' : 'px-2 bg-[#2680eb] text-white'">{{ planLabel }}</span>
              <button
                @click="removeArtist('remixer', artist.id)"
                class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-ditto-subtext hover:text-error opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove artist"
              >
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <span class="text-[13px] text-ditto-text text-center leading-tight w-full truncate">{{ artist.name }}</span>
          </div>

          <button
            v-if="artists.remixer.length < 4"
            @click="openArtistModal('remixer')"
            class="flex flex-col items-center gap-2 w-[72px] group"
          >
            <div class="w-16 h-16 rounded-full bg-ditto-light-grey border-2 border-[#c89bff] flex items-center justify-center group-hover:bg-[#c89bff]/20 transition-colors">
              <img src="/img/suite/add-artist.svg" alt="" class="h-8 w-auto" />
            </div>
            <span class="text-[13px] text-ditto-purple text-center leading-tight">{{ artists.remixer.length ? '+ Add More Artists' : 'Add Artists' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Select Artists Modal -->
    <div v-if="showArtistModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-[2px]" @click.self="showArtistModal = false">
      <div class="bg-white rounded-2xl shadow-2xl w-[460px] max-w-[90vw] flex flex-col gap-4 p-6">
        <!-- Header -->
        <div class="flex items-start justify-between">
          <h3 class="font-bold text-[22px] text-ditto-text tracking-[-0.03em] leading-tight">Your Artists</h3>
          <button @click="showArtistModal = false" class="text-ditto-subtext hover:text-ditto-text p-1 -m-1 rounded-md transition-colors">
            <svg class="w-[18px] h-[18px]" viewBox="0 0 18 18" fill="none">
              <path d="M2 2L16 16M16 2L2 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <p class="text-sm text-ditto-text -mt-2">
          You can select up to {{ maxForType(modalType) }} {{ modalTypeLabel.toLowerCase() }} artists<template v-if="modalType === 'primary'">, including at least one <strong>Plan Artist.</strong> They will be displayed in the order selected.</template>
        </p>

        <!-- Search -->
        <div class="relative">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ditto-subtext pointer-events-none" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.5"/>
            <path d="M11 11L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search artists..."
            class="w-full h-10 rounded-full border border-gray-300 pl-9 pr-9 text-sm text-ditto-text focus:outline-none focus:border-ditto-purple focus:ring-2 focus:ring-ditto-purple/10 transition-all"
          />
          <button
            v-if="searchQuery"
            @click="searchQuery = ''"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-ditto-light-grey flex items-center justify-center text-ditto-subtext hover:text-ditto-text"
          >
            <svg class="w-2.5 h-2.5" viewBox="0 0 10 10" fill="none">
              <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <!-- Selection counter -->
        <div class="flex items-center justify-between text-xs text-ditto-subtext -mt-1">
          <span><strong class="text-ditto-text font-semibold">{{ tempSelection.length }}</strong> of {{ maxForType(modalType) }} selected</span>
          <span v-if="modalType === 'primary' && planHint" :class="hasPlanArtist ? 'text-success' : 'text-ditto-subtext'">
            {{ planHint }}
          </span>
        </div>

        <!-- Artist Grid -->
        <div class="grid grid-cols-4 gap-x-3 gap-y-4 max-h-[320px] overflow-y-auto py-1 px-0.5 -mx-0.5 scrollbar-thin">
          <!-- Add New Artist tile -->
          <button
            @click="showAddNewModal = true"
            class="flex flex-col items-center gap-2 group"
          >
            <div class="w-[84px] h-[84px] rounded-full border-2 border-[#c89bff] bg-ditto-light-grey flex items-center justify-center group-hover:bg-[#c89bff]/20 transition-colors">
              <img src="/img/suite/add-artist.svg" alt="" class="h-10 w-auto" />
            </div>
            <span class="text-[13px] text-ditto-purple text-center leading-tight">+ Add New Artist</span>
          </button>

          <!-- Artist tiles -->
          <button
            v-for="artist in filteredArtists"
            :key="artist.id"
            @click="!isArtistUsedElsewhere(artist.id) ? toggleArtistSelection(artist) : null"
            :class="[
              'flex flex-col items-center gap-2',
              isArtistUsedElsewhere(artist.id) ? 'opacity-40 cursor-not-allowed' : 'group'
            ]"
          >
            <div
              class="relative w-[84px] h-[84px] rounded-full flex items-center justify-center text-white font-bold text-[30px] tracking-[-0.03em] transition-all"
              :style="{ backgroundColor: artist.color }"
              :class="[
                isArtistSelected(artist.id) ? 'ring-[3px] ring-[#2680eb]' : '',
                !isArtistUsedElsewhere(artist.id) ? 'group-hover:-translate-y-0.5' : ''
              ]"
            >
              {{ artist.initials.charAt(0) }}
              <!-- Plan label: video Plan (or pre-plan) Artists in the video builder, music ones in the music builder -->
              <span
                v-if="showPlanLabelInModal(artist.id)"
                class="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium leading-none px-2.5 py-1 rounded-sm whitespace-nowrap"
                :class="isVideo ? 'bg-[#8640f4] text-white' : 'bg-[#2680eb] text-white'"
              >{{ planLabel }}</span>
              <!-- Selected: its place in the order -->
              <span
                v-if="isArtistSelected(artist.id)"
                class="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#2680eb] text-white text-xs font-semibold flex items-center justify-center ring-2 ring-white"
              >{{ selectionOrder(artist.id) }}</span>
            </div>
            <span
              class="text-[13px] text-center leading-tight max-w-[92px] break-words"
              :class="isArtistSelected(artist.id) ? 'font-semibold' : ''"
            >{{ artist.name }}</span>
            <span v-if="isArtistUsedElsewhere(artist.id)" class="text-[10px] text-ditto-subtext text-center">Already selected</span>
            <!-- Music builder only: artists already paid up for time-synced lyrics (BA-179) -->
            <span v-if="context === 'music' && isTslActivated(artist.id)" class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e6fbf1] text-[#0f8a4f]">Lyrics unlocked</span>
          </button>

          <!-- Empty state -->
          <div v-if="filteredArtists.length === 0" class="col-span-4 text-center py-7 text-sm text-ditto-subtext">
            No artists match <strong class="text-ditto-text font-semibold">"{{ searchQuery }}"</strong>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex justify-center mt-1">
          <button
            @click="confirmArtistSelection"
            :disabled="!canConfirmSelection"
            :class="[
              'h-[52px] px-9 min-w-[200px] rounded-full text-[15px] font-medium transition-all',
              canConfirmSelection
                ? 'bg-ditto-purple text-white hover:opacity-95 active:translate-y-px'
                : 'bg-gray-300/60 text-gray-400 cursor-not-allowed'
            ]"
          >Add Artists</button>
        </div>
      </div>
    </div>

    <!-- Upgrade Artist (video subscribers): no video Plan Artist among the chosen primaries -->
    <div v-if="showUpgradeModal" class="fixed inset-0 z-[60] flex items-center justify-center bg-black/10 backdrop-blur-[2px]" @click.self="showUpgradeModal = false">
      <div class="bg-white rounded-2xl shadow-2xl w-[460px] max-w-[90vw] flex flex-col gap-4 p-6" data-testid="upgrade-artist">
        <h3 class="font-bold text-[22px] text-ditto-text tracking-[-0.03em] leading-tight">No Plan Artist Selected</h3>
        <p class="text-sm text-ditto-text -mt-2">You need to pick at least one Plan Artist as a Primary Artist, would you like to upgrade one?</p>
        <div class="grid grid-cols-4 gap-x-3 gap-y-4 py-1">
          <button v-for="artist in tempSelection" :key="artist.id" class="flex flex-col items-center gap-2 group" @click="upgradeChoice = upgradeChoice === artist.id ? null : artist.id">
            <div
              class="relative w-[84px] h-[84px] rounded-full flex items-center justify-center text-white font-bold text-[30px] tracking-[-0.03em] transition-all group-hover:-translate-y-0.5"
              :style="{ backgroundColor: colorFor(artist.id) }"
              :class="upgradeChoice === artist.id ? 'ring-[3px] ring-[#2680eb]' : ''"
            >
              {{ artist.initials.charAt(0) }}
              <span v-if="upgradeChoice === artist.id" class="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#2680eb] text-white flex items-center justify-center ring-2 ring-white">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </span>
            </div>
            <span class="text-[13px] text-center leading-tight max-w-[92px] break-words" :class="upgradeChoice === artist.id ? 'font-semibold' : ''">{{ artist.name }}</span>
          </button>
        </div>
        <p class="text-xs text-ditto-subtext -mt-1">{{ upgradeSeatNote }}</p>
        <div class="flex justify-center gap-2.5 mt-1">
          <button @click="showUpgradeModal = false" class="w-[160px] h-[52px] rounded-full border border-gray-300 bg-[#e8e8ff] text-sm text-ditto-text hover:opacity-90 transition-opacity">Go Back</button>
          <button
            @click="confirmUpgrade"
            :disabled="!upgradeChoice"
            :class="['w-[160px] h-[52px] rounded-full text-sm font-medium transition-all', upgradeChoice ? 'bg-ditto-purple text-white hover:opacity-95' : 'bg-gray-300/60 text-gray-400 cursor-not-allowed']"
          >Upgrade Artist</button>
        </div>
      </div>
    </div>

    <!-- Add New Artist Modal -->
    <div v-if="showAddNewModal" class="fixed inset-0 z-[60] flex items-center justify-center bg-black/10 backdrop-blur-[2px]" @click.self="showAddNewModal = false">
      <div class="bg-white rounded-[22px] shadow-2xl w-[460px] max-w-[90vw] max-h-[92vh] overflow-y-auto">
        <h3 class="font-bold text-2xl text-ditto-text tracking-[-0.03em] px-5 pt-5 pb-3.5">Add New Artist</h3>

        <!-- Artist image -->
        <div class="flex items-center gap-3.5 px-5 pb-4">
          <div class="w-[60px] h-[60px] rounded-full bg-ditto-subtext flex items-center justify-center flex-shrink-0">
            <svg class="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none">
              <path d="M9 4l-1.5 2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5L15 4H9z" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
              <circle cx="12" cy="13" r="3.5" stroke="#ffffff" stroke-width="1.6"/>
            </svg>
          </div>
          <span class="text-base text-gray-400">Artist Image</span>
        </div>

        <!-- Artist name -->
        <div class="border-t border-gray-300 px-5 py-4">
          <input
            v-model="newArtistName"
            type="text"
            placeholder="Artist name"
            class="w-full text-base text-ditto-text bg-transparent border-0 outline-none placeholder:text-gray-400"
          />
        </div>

        <!-- Plan Artist toggle -->
        <div class="border-t border-gray-300 px-5 py-4 flex items-center justify-between">
          <div>
            <span class="text-base text-ditto-text">Make this artist a Plan Artist?</span>
            <span v-if="planSeatsLine" class="block text-[11px] text-ditto-purple mt-0.5">{{ planSeatsLine }}</span>
          </div>
          <button
            @click="newArtistIsPlan = !newArtistIsPlan"
            :class="[
              'w-[51px] h-[31px] rounded-full relative transition-colors flex-shrink-0',
              newArtistIsPlan ? 'bg-[#34c759]' : 'bg-[#e9e9eb]'
            ]"
          >
            <span :class="[
              'absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-md transition-transform',
              newArtistIsPlan ? 'translate-x-[20px]' : 'translate-x-0'
            ]"></span>
          </button>
        </div>

        <!-- Connect Artist Profiles -->
        <h4 class="font-bold text-base text-ditto-text px-5 pt-5 pb-2.5">Connect Artist Profiles</h4>

        <!-- Spotify ID: always required, so releases land on the right profile. An artist
             with no profile yet ticks the box and Spotify creates one on delivery. -->
        <div class="border-t border-gray-300 px-5 py-4 flex flex-col gap-1.5">
          <label for="new-artist-spotify-id" class="text-[13px] font-medium text-ditto-subtext flex items-center gap-2">
            Spotify ID
            <span class="text-[10px] font-semibold uppercase tracking-[1px] text-ditto-subtext/70">Required</span>
          </label>
          <div class="flex items-center gap-2.5">
            <img src="/img/spotify-icon.svg" alt="Spotify" :class="['w-5 h-5 flex-shrink-0', newArtistGenerateSpotifyId ? 'opacity-40' : '']" />
            <input
              id="new-artist-spotify-id"
              v-model="newArtistSpotifyId"
              type="text"
              :disabled="newArtistGenerateSpotifyId"
              :placeholder="newArtistGenerateSpotifyId ? 'A new ID will be generated' : '1Xyo4u8uXC1ZmMpatF05PJ'"
              class="flex-1 text-base text-ditto-text bg-transparent border-0 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed"
            />
          </div>
          <label class="flex items-center gap-3 cursor-pointer group mt-2.5">
            <span :class="['w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors flex-shrink-0', newArtistGenerateSpotifyId ? 'border-ditto-purple bg-ditto-purple' : 'border-gray-300 group-hover:border-ditto-purple/50']">
              <svg v-if="newArtistGenerateSpotifyId" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <input type="checkbox" class="sr-only" :checked="newArtistGenerateSpotifyId" @change="toggleGenerateSpotifyId" />
            <span class="text-sm text-ditto-text">I don't have a Spotify artist ID, generate a new one</span>
          </label>
        </div>

        <!-- Apple Music ID: optional, with the same "generate a new one" choice -->
        <div class="border-t border-gray-300 px-5 py-4 flex flex-col gap-1.5">
          <label for="new-artist-apple-id" class="text-[13px] font-medium text-ditto-subtext">Apple Music ID</label>
          <div class="flex items-center gap-2.5">
            <img src="/img/apple-music-icon.svg" alt="Apple Music" :class="['w-5 h-5 flex-shrink-0', newArtistGenerateAppleId ? 'opacity-40' : '']" />
            <input
              id="new-artist-apple-id"
              v-model="newArtistAppleId"
              type="text"
              :disabled="newArtistGenerateAppleId"
              :placeholder="newArtistGenerateAppleId ? 'A new ID will be generated' : '159260351'"
              class="flex-1 text-base text-ditto-text bg-transparent border-0 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed"
            />
          </div>
          <label class="flex items-center gap-3 cursor-pointer group mt-2.5">
            <span :class="['w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors flex-shrink-0', newArtistGenerateAppleId ? 'border-ditto-purple bg-ditto-purple' : 'border-gray-300 group-hover:border-ditto-purple/50']">
              <svg v-if="newArtistGenerateAppleId" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <input type="checkbox" class="sr-only" :checked="newArtistGenerateAppleId" @change="toggleGenerateAppleId" />
            <span class="text-sm text-ditto-text">I don't have an Apple Music artist ID, generate a new one</span>
          </label>
        </div>

        <!-- Footer -->
        <div class="border-t border-gray-300 px-5 py-5 flex justify-center gap-2.5">
          <button
            @click="showAddNewModal = false"
            class="w-[160px] h-[52px] rounded-full border border-gray-300 bg-[#e8e8ff] text-sm text-ditto-text hover:opacity-90 transition-opacity"
          >Cancel</button>
          <button
            @click="addNewArtist"
            :aria-disabled="!canAddNewArtist"
            :class="[
              'w-[160px] h-[52px] rounded-full text-sm font-medium transition-all',
              canAddNewArtist
                ? 'bg-ditto-purple text-white hover:opacity-95'
                : 'bg-gray-300/60 text-gray-400 cursor-not-allowed'
            ]"
          >+ Add Artist</button>
        </div>
      </div>
    </div>

    <!-- Says what's missing when the greyed-out Add Artist button is tapped -->
    <Toast :visible="addBlockedToast.visible" :message="addBlockedToast.message" type="warning" @close="addBlockedToast.visible = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onUnmounted } from 'vue'
import Toast from '../../../components/ui/Toast.vue'
import { mockArtists } from '../../../data/videoMockData'
import { isTslActivated } from '../../../data/timedLyrics'
import { accountPlan, isVideoPlanArtist, videoSeatsFree } from '../../../data/accountPlan'
import { settleVideoPrePlan, videoUserMode, hasVideoPlanPrimary } from '../../../data/videoPlanArtists'

interface ArtistEntry {
  id: string
  name: string
  initials: string
}

interface ArtistsData {
  primary: ArtistEntry[]
  featured: ArtistEntry[]
  remixer: ArtistEntry[]
  showFeatured: boolean
  showRemixer: boolean
  // Video builder only: artists marked pre-plan on this release (see videoPlanArtists.ts)
  prePlanIds?: string[]
  autoPrePlanId?: string | null
}

const props = defineProps<{
  artists: ArtistsData
  // Word used in the intro copy ("video" by default; the music builder passes "music")
  context?: string
  // Hides the section heading/intro for embedded use (e.g. per-track artists)
  compact?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:artists', artists: ArtistsData): void
}>()

const showArtistModal = ref(false)
const showAddNewModal = ref(false)
const modalType = ref<'primary' | 'featured' | 'remixer'>('primary')
const tempSelection = ref<ArtistEntry[]>([])
const searchQuery = ref('')

// Add New Artist form state
const newArtistName = ref('')
const newArtistSpotifyId = ref('')
const newArtistAppleId = ref('')
const newArtistIsPlan = ref(false)

// Spotify ID rule: every new artist needs a Spotify profile, so releases land on the
// right artist instead of a duplicate. Either an existing ID is entered, or the user
// says they don't have one and a new profile is generated. Add stays disabled until
// one of the two is true.
const newArtistGenerateSpotifyId = ref(false)
const toggleGenerateSpotifyId = () => {
  newArtistGenerateSpotifyId.value = !newArtistGenerateSpotifyId.value
  if (newArtistGenerateSpotifyId.value) newArtistSpotifyId.value = ''
}
// Apple Music: optional, so neither the ID nor the tick blocks Add.
const newArtistGenerateAppleId = ref(false)
const toggleGenerateAppleId = () => {
  newArtistGenerateAppleId.value = !newArtistGenerateAppleId.value
  if (newArtistGenerateAppleId.value) newArtistAppleId.value = ''
}
const canAddNewArtist = computed(() =>
  !!newArtistName.value.trim() && (!!newArtistSpotifyId.value.trim() || newArtistGenerateSpotifyId.value)
)

const allArtists = ref([...mockArtists])

// ── Plan Artists ──
// The music builder goes by the music plan. The video builder goes by the video
// subscription only (BA-168): video Plan Artists and this release's pre-plan artists
// carry the "Plan" label, music Plan Artists don't.
const isVideo = computed(() => (props.context ?? 'video') === 'video')
// Pre-plan marks while the popup is open (saved on Add Artists)
const tempPrePlan = ref<string[]>([])
const isPlanArtist = (id: string, prePlan: string[] = props.artists.prePlanIds ?? []) =>
  isVideo.value
    ? isVideoPlanArtist(id) || prePlan.includes(id)
    : !!allArtists.value.find(a => a.id === id)?.plan
// Ditto+ RLS: pre-plan is kept in the background only, no label
// The two plans never cross over, so the video builder names its own
const planLabel = computed(() => (isVideo.value ? 'Video Plan' : 'Plan'))
const showPlanLabel = (id: string) => isPlanArtist(id) && !(isVideo.value && videoUserMode() === 'rls')
const showPlanLabelInModal = (id: string) => isPlanArtist(id, tempPrePlan.value) && !(isVideo.value && videoUserMode() === 'rls')
const selectionOrder = (id: string) => tempSelection.value.findIndex(a => a.id === id) + 1

const planArtistMissing = computed(() =>
  isVideo.value && videoUserMode() !== 'rls' && props.artists.primary.length > 0 && !hasVideoPlanPrimary(props.artists)
)

const planSeatsLine = computed(() => {
  if (!isVideo.value) return '(1/2 Remaining)'
  if (videoUserMode() !== 'subscriber') return ''
  return `(${videoSeatsFree()}/${accountPlan.videoSeats} Remaining)`
})

// Resolve an artist's brand colour for their avatar (mock + newly added).
const colorFor = (id: string) => allArtists.value.find(a => a.id === id)?.color || '#5f1fff'

// Plan (and pre-plan) artists first, then alphabetical
const filteredArtists = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const list = q ? allArtists.value.filter(a => a.name.toLowerCase().includes(q)) : [...allArtists.value]
  const rank = (id: string) => (isPlanArtist(id, tempPrePlan.value) ? 0 : 1)
  return list.sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name))
})

const modalTypeLabel = computed(() => {
  if (modalType.value === 'primary') return 'Primary'
  if (modalType.value === 'featured') return 'Featured'
  return 'Remix'
})

const hasPlanArtist = computed(() => tempSelection.value.some(sel => isPlanArtist(sel.id, tempPrePlan.value)))

// Music: a Plan Artist has to be in the selection. Video: any selection can be confirmed,
// then the first artist becomes pre-plan (new users) or the Upgrade Artist popup opens (subscribers).
const canConfirmSelection = computed(() =>
  tempSelection.value.length > 0 && (modalType.value !== 'primary' || isVideo.value || hasPlanArtist.value)
)
const planHint = computed(() => {
  if (!isVideo.value) return hasPlanArtist.value ? 'Plan Artist included' : 'Include at least one Plan Artist'
  if (videoUserMode() === 'rls') return ''
  if (hasPlanArtist.value) return 'Plan Artist included'
  if (videoUserMode() === 'new') return tempSelection.value.length ? `${tempSelection.value[0].name} will be your Plan Artist` : 'The first artist you pick will be your Plan Artist'
  return 'Include at least one Plan Artist'
})

const maxForType = (type: 'primary' | 'featured' | 'remixer') => {
  if (type === 'featured') return 10
  if (type === 'primary') return 4
  return 4
}

const openArtistModal = (type: 'primary' | 'featured' | 'remixer') => {
  modalType.value = type
  tempSelection.value = [...props.artists[type]]
  // The system's own pick is worked out again on Add Artists, so it isn't carried in
  tempPrePlan.value = (props.artists.prePlanIds ?? []).filter(id => id !== props.artists.autoPrePlanId)
  searchQuery.value = ''
  showArtistModal.value = true
}

const isArtistSelected = (id: string) => {
  return tempSelection.value.some(a => a.id === id)
}

// Check if artist is already used in a different role at the release level
const isArtistUsedElsewhere = (id: string) => {
  const otherTypes = (['primary', 'featured', 'remixer'] as const).filter(t => t !== modalType.value)
  return otherTypes.some(t => props.artists[t].some(a => a.id === id))
}

const toggleArtistSelection = (artist: { id: string; name: string; initials: string }) => {
  const index = tempSelection.value.findIndex(a => a.id === artist.id)
  if (index >= 0) {
    tempSelection.value.splice(index, 1)
  } else if (tempSelection.value.length < maxForType(modalType.value)) {
    tempSelection.value.push({ id: artist.id, name: artist.name, initials: artist.initials })
  } else {
    const what = modalType.value === 'primary' ? 'primary artists' : modalType.value === 'featured' ? 'featured artists' : 'remixers'
    showAddBlockedToast(`You've reached the maximum number of ${what} for this release.`)
  }
}

// Video builder: every change to the artists re-settles the pre-plan marks
const save = (updated: ArtistsData) => emit('update:artists', isVideo.value ? settleVideoPrePlan(updated) : updated)

// Upgrade Artist popup (video subscribers)
const showUpgradeModal = ref(false)
const upgradeChoice = ref<string | null>(null)
const upgradeSeatNote = computed(() =>
  videoSeatsFree() > 0
    ? `${videoSeatsFree()} of ${accountPlan.videoSeats} Plan Artist ${accountPlan.videoSeats === 1 ? 'place' : 'places'} free on your video subscription.`
    : 'Your video subscription has no free Plan Artist places. You can add one when you complete the release.'
)

const confirmArtistSelection = () => {
  if (isVideo.value && modalType.value === 'primary' && videoUserMode() === 'subscriber' && !hasPlanArtist.value) {
    // One artist to choose from: already picked
    upgradeChoice.value = tempSelection.value.length === 1 ? tempSelection.value[0].id : null
    showUpgradeModal.value = true
    return
  }
  const updated = { ...props.artists, prePlanIds: [...tempPrePlan.value] }
  updated[modalType.value] = [...tempSelection.value]
  save(updated)
  showArtistModal.value = false
}

const confirmUpgrade = () => {
  if (!upgradeChoice.value) return
  tempPrePlan.value.push(upgradeChoice.value)
  showUpgradeModal.value = false
  confirmArtistSelection()
}

const removeArtist = (type: 'primary' | 'featured' | 'remixer', id: string) => {
  const updated = { ...props.artists }
  updated[type] = updated[type].filter(a => a.id !== id)
  save(updated)
}

const toggleSection = (key: 'showFeatured' | 'showRemixer') => {
  const updated = { ...props.artists }
  updated[key] = !updated[key]
  // Video builder: switching a section off takes its artists off the release
  if (isVideo.value && !updated[key]) updated[key === 'showFeatured' ? 'featured' : 'remixer'] = []
  save(updated)
}

const addBlockedToast = reactive({ visible: false, message: '' })
let addBlockedTimer: ReturnType<typeof setTimeout> | undefined
const showAddBlockedToast = (message: string) => {
  addBlockedToast.message = message
  addBlockedToast.visible = true
  clearTimeout(addBlockedTimer)
  addBlockedTimer = setTimeout(() => { addBlockedToast.visible = false }, 4000)
}
onUnmounted(() => clearTimeout(addBlockedTimer))

const addNewArtist = () => {
  // The button looks disabled but still takes the tap, so it can say what's missing
  if (!canAddNewArtist.value) {
    showAddBlockedToast(!newArtistName.value.trim()
      ? 'Add an artist name to continue.'
      : 'Add a Spotify ID, or tick the box to generate a new one.')
    return
  }
  addBlockedToast.visible = false

  const name = newArtistName.value.trim()
  const id = 'new_' + Date.now()
  const initials = name.split(' ').map(w => w.charAt(0).toUpperCase()).join('').slice(0, 2)
  const colors = ['#3a3f5c','#7e6a55','#4f8a6b','#7a3a2c','#5f1fff','#a85be0','#e07a3a','#2e89c9']
  const color = colors[Math.floor(Math.random() * colors.length)]

  // Add to the artist list
  allArtists.value.push({ id, name, initials, plan: !isVideo.value && newArtistIsPlan.value, color })
  // Video: a new Plan Artist is pre-plan on this release until checkout
  if (isVideo.value && newArtistIsPlan.value) tempPrePlan.value.push(id)

  // Auto-select in the current modal
  if (tempSelection.value.length < maxForType(modalType.value)) {
    tempSelection.value.push({ id, name, initials })
  }

  // Reset form
  newArtistName.value = ''
  newArtistSpotifyId.value = ''
  newArtistAppleId.value = ''
  newArtistIsPlan.value = false
  newArtistGenerateSpotifyId.value = false
  newArtistGenerateAppleId.value = false
  showAddNewModal.value = false
}
</script>
