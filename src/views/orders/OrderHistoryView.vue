<template>
  <div class="max-w-[1120px] mx-auto">
    <OrderDetailView v-if="openOrder" :order="openOrder" @back="openOrder = null" @support="flash('Support would open here')" />

    <template v-else>
      <!-- Heading + prototype-only state toggle -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
        <h1 class="font-satoshi font-black text-xl sm:text-3xl lg:text-[42px] tracking-[-0.03em] text-ditto-text">
          <img src="/img/products/basket.svg" alt="" class="h-8 sm:h-10 lg:h-12 w-auto inline-block align-middle mr-2 sm:mr-3 -mt-1" />Your Order History
        </h1>
        <div class="flex items-center gap-1.5 text-xs text-ditto-subtext flex-shrink-0">
          <span class="mr-1">Demo:</span>
          <button
            v-for="d in (['Orders', 'No orders'] as const)" :key="d"
            @click="demo = d"
            :class="['px-3 py-1 rounded-full transition-colors', demo === d ? 'bg-ditto-purple text-white' : 'bg-ditto-light-grey text-ditto-subtext hover:text-ditto-text']"
          >{{ d }}</button>
        </div>
      </div>

      <!-- Customer has never ordered: search, filters, table and pagination are hidden -->
      <div v-if="demo === 'No orders'" class="bg-white rounded-2xl border border-gray-200">
        <NewUserEmptyState
          icon="/img/suite/distro.svg"
          title="You don’t have any orders yet"
          message="When you buy a release, service or promotion, it’ll appear here."
          cta-label="Start a release"
          @cta="$emit('navigate', 'music-builder')"
        />
      </div>

      <template v-else>
        <!-- Search + filters -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="w-full sm:w-auto"><SearchInput v-model="query" placeholder="Search by reference, e.g. 418237" width-class="w-full sm:w-72" /></div>
          <div class="flex flex-wrap items-center gap-2 sm:gap-3">
            <div v-for="f in filterMenus" :key="f.id" class="relative">
              <button
                @click.stop="openMenu = openMenu === f.id ? null : f.id"
                class="flex items-center gap-2 px-4 border border-ditto-border-grey rounded-lg text-sm hover:bg-ditto-light-grey transition-all h-10"
              >
                <span class="text-ditto-subtext">{{ f.label }}:</span>
                <span class="font-medium text-ditto-text">{{ f.current }}</span>
                <IconChevronDown class="w-4 h-4 text-ditto-subtext" />
              </button>
              <div v-if="openMenu === f.id" class="absolute right-0 top-full mt-1 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                <button
                  v-for="opt in f.options" :key="opt.key"
                  @click="f.select(opt.key)"
                  :class="['w-full px-4 py-2 text-left text-sm transition-colors', f.value === opt.key ? 'bg-ditto-light-grey text-ditto-purple font-medium' : 'text-ditto-text hover:bg-ditto-light-grey']"
                >{{ opt.label }}</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Orders -->
        <div class="bg-white rounded-2xl border border-gray-200 p-2">
          <div class="hidden md:grid gap-4 px-4 py-3 text-xs text-ditto-subtext" :class="cols">
            <span>Reference</span><span>Status</span><span>Date</span><span>Total</span><span></span>
          </div>

          <template v-for="o in pageRows" :key="o.id">
            <!-- Desktop row -->
            <div class="hidden md:grid gap-4 px-4 py-3.5 items-center hover:bg-ditto-light-grey rounded-2xl transition-colors cursor-pointer" :class="cols" @click="openOrder = o">
              <span class="text-base font-semibold text-ditto-text tabular-nums">#{{ o.id }}</span>
              <span><StatusPill :variant="orderStatusMeta[o.status].variant" :label="orderStatusMeta[o.status].label" /></span>
              <span class="text-sm text-ditto-text">{{ formatOrderDate(o.placed) }}</span>
              <span class="text-base font-semibold text-ditto-text tabular-nums">{{ formatOrderMoney(orderTotal(o)) }}</span>
              <span class="flex justify-end">
                <button @click.stop="openOrder = o" :aria-label="`View details for order #${o.id}`" class="inline-flex items-center gap-1.5 pl-4 pr-3 py-2 rounded-full border border-gray-200 bg-white text-sm font-medium text-ditto-text hover:border-ditto-purple hover:text-ditto-purple transition-colors">
                  View details
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
                </button>
              </span>
            </div>

            <!-- Mobile twin -->
            <div class="md:hidden px-2 py-3.5 border-b border-gray-100 last:border-b-0">
              <div class="flex items-center justify-between gap-3">
                <span class="text-base font-semibold text-ditto-text tabular-nums">#{{ o.id }}</span>
                <StatusPill :variant="orderStatusMeta[o.status].variant" :label="orderStatusMeta[o.status].label" />
              </div>
              <div class="flex items-center justify-between gap-3 mt-1.5">
                <span class="text-sm text-ditto-subtext">{{ formatOrderDate(o.placed) }}</span>
                <span class="text-base font-semibold text-ditto-text tabular-nums">{{ formatOrderMoney(orderTotal(o)) }}</span>
              </div>
              <button @click="openOrder = o" :aria-label="`View details for order #${o.id}`" class="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-ditto-text hover:bg-ditto-light-grey transition-colors">
                View details
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
              </button>
            </div>
          </template>

          <EmptyState
            v-if="filtered.length === 0"
            type="no-results"
            title="No orders match these filters"
            message="Try a different status or year, or clear your search."
            action-label="Clear filters"
            @action="clearFilters"
          />
        </div>

        <!-- Pagination -->
        <div class="flex flex-wrap items-center justify-between gap-3 mt-4 text-sm text-ditto-subtext">
          <span>Showing {{ shownLabel }} of {{ filtered.length }} {{ filtered.length === 1 ? 'order' : 'orders' }}</span>
          <div class="flex gap-2">
            <button :disabled="page === 0" @click="page--" class="px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-ditto-text hover:bg-ditto-light-grey transition-colors disabled:opacity-40 disabled:pointer-events-none">Previous</button>
            <button :disabled="page >= pageCount - 1" @click="page++" class="px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-ditto-text hover:bg-ditto-light-grey transition-colors disabled:opacity-40 disabled:pointer-events-none">Next</button>
          </div>
        </div>
      </template>
    </template>

    <Toast :visible="toastVisible" :message="toastMessage" type="info" @close="toastVisible = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import SearchInput from '../../components/common/SearchInput.vue'
import StatusPill from '../../components/common/StatusPill.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import NewUserEmptyState from '../../components/common/NewUserEmptyState.vue'
import Toast from '../../components/ui/Toast.vue'
import { IconChevronDown } from '../../components/icons'
import OrderDetailView from './OrderDetailView.vue'
import { useDemoUser } from '../../composables/useDemoUser'
import { orders, orderStatusMeta, orderStatusFilters, orderTotal, formatOrderMoney, formatOrderDate, type Order } from '../../data/orderHistoryMockData'

defineEmits<{ (e: 'navigate', section: string): void }>()

const PAGE_SIZE = 8
const cols = 'grid-cols-[130px_170px_130px_110px_minmax(0,1fr)]'

// The New User demo starts on the no-orders state
const { isNewUser } = useDemoUser()
const demo = ref<'Orders' | 'No orders'>(isNewUser.value ? 'No orders' : 'Orders')
watch(isNewUser, (v) => { demo.value = v ? 'No orders' : 'Orders' })

// ?order=418237 opens that order directly (handy for sharing a state)
const linked = new URLSearchParams(window.location.search).get('order')
const openOrder = ref<Order | null>(orders.find((o) => o.id === linked) ?? null)
watch(openOrder, () => window.scrollTo({ top: 0 }))

const query = ref('')
const status = ref('all')
const year = ref('all')
const page = ref(0)

const years = [...new Set(orders.map((o) => o.placed.slice(0, 4)))]
const yearOptions = [{ key: 'all', label: 'All years' }, ...years.map((y) => ({ key: y, label: y }))]

const filtered = computed(() => {
  const q = query.value.trim().replace(/^#/, '')
  const group = orderStatusFilters.find((f) => f.key === status.value)
  return orders
    .filter((o) => year.value === 'all' || o.placed.startsWith(year.value))
    .filter((o) => !q || o.id.includes(q))
    .filter((o) => !group?.statuses || group.statuses.includes(o.status))
    .sort((a, b) => b.placed.localeCompare(a.placed))
})

watch([query, status, year], () => { page.value = 0 })

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const pageRows = computed(() => filtered.value.slice(page.value * PAGE_SIZE, (page.value + 1) * PAGE_SIZE))
const shownLabel = computed(() =>
  filtered.value.length ? `${page.value * PAGE_SIZE + 1}–${page.value * PAGE_SIZE + pageRows.value.length}` : '0'
)

const clearFilters = () => { query.value = ''; status.value = 'all'; year.value = 'all' }

// Status / Year dropdowns
const openMenu = ref<string | null>(null)
const filterMenus = computed(() => [
  {
    id: 'status', label: 'Status', value: status.value,
    current: orderStatusFilters.find((f) => f.key === status.value)?.label ?? '',
    options: orderStatusFilters.map((f) => ({ key: f.key, label: f.label })),
    select: (k: string) => { status.value = k; openMenu.value = null },
  },
  {
    id: 'year', label: 'Year', value: year.value,
    current: yearOptions.find((y) => y.key === year.value)?.label ?? '',
    options: yearOptions,
    select: (k: string) => { year.value = k; openMenu.value = null },
  },
])
const closeMenus = () => { openMenu.value = null }
onMounted(() => document.addEventListener('click', closeMenus))
onUnmounted(() => document.removeEventListener('click', closeMenus))

const toastVisible = ref(false)
const toastMessage = ref('')
const flash = (m: string) => { toastMessage.value = m; toastVisible.value = true }
</script>
