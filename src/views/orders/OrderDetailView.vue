<template>
  <div>
    <!-- Back -->
    <button @click="$emit('back')" class="inline-flex items-center gap-1.5 text-sm font-semibold text-ditto-subtext hover:text-ditto-text transition-colors mb-4">
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>
      Order history
    </button>

    <!-- Heading -->
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h1 class="font-satoshi font-black text-xl sm:text-3xl lg:text-[42px] tracking-[-0.03em] text-ditto-text">Order #{{ order.id }}</h1>
      <StatusPill :variant="meta.variant" :label="meta.label" />
    </div>
    <p class="text-sm text-ditto-subtext mt-1.5 mb-6">Placed {{ formatOrderDate(order.placed) }} at {{ formatOrderTime(order.placed) }}</p>

    <!-- Status notice -->
    <div
      v-if="notice"
      :role="order.status === 'failed' ? 'alert' : 'status'"
      :class="['rounded-xl border px-4 py-3.5 mb-6 flex flex-wrap items-center justify-between gap-3', notice.box]"
    >
      <div class="flex gap-3 min-w-0">
        <svg :class="['w-5 h-5 flex-shrink-0 mt-0.5', notice.icon]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <template v-if="order.status === 'failed' || order.status === 'cancelled'"><circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/></template>
          <template v-else-if="order.status === 'processing'"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></template>
          <template v-else><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></template>
        </svg>
        <div>
          <p class="text-sm font-semibold text-ditto-text">{{ notice.title }}</p>
          <p class="text-sm text-ditto-subtext mt-0.5">{{ notice.body }}</p>
        </div>
      </div>
      <button v-if="order.status === 'failed'" @click="$emit('support')" class="px-5 py-2.5 text-sm font-semibold rounded-full text-white btn-pop-dark hover:opacity-90 transition-opacity flex-shrink-0">Contact support</button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
      <!-- ── Items ── -->
      <section class="bg-white rounded-2xl border border-gray-200 overflow-hidden" aria-label="Items">
        <div class="hidden sm:grid grid-cols-[56px_minmax(0,1fr)_auto] gap-5 px-6 py-3 text-xs text-ditto-subtext">
          <span></span><span>Details</span><span class="text-right">Price</span>
        </div>

        <template v-for="(item, i) in order.items" :key="i">
          <div class="grid grid-cols-[48px_minmax(0,1fr)_auto] sm:grid-cols-[56px_minmax(0,1fr)_auto] gap-4 sm:gap-5 items-center px-4 sm:px-6 py-5 border-t border-gray-200">
            <img v-if="item.imageKind === 'artwork'" :src="item.image" :alt="`${item.title} artwork`" class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg object-cover" />
            <span v-else class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-ditto-light-grey flex items-center justify-center">
              <img :src="item.image" alt="" class="w-7 h-7" />
            </span>
            <div class="min-w-0">
              <p class="text-base font-medium text-ditto-text truncate">{{ item.title }}</p>
              <p class="text-sm text-ditto-subtext">{{ item.kind }}</p>
              <p v-if="item.detail" class="text-sm text-ditto-subtext">{{ item.detail }}</p>
            </div>
            <p class="text-base font-semibold text-ditto-text tabular-nums text-right whitespace-nowrap">{{ formatOrderMoney(item.price) }}</p>
          </div>

          <!-- Child items sit directly under their parent -->
          <div
            v-for="child in item.children" :key="child.name"
            class="grid grid-cols-[48px_minmax(0,1fr)_auto] sm:grid-cols-[56px_minmax(0,1fr)_auto] gap-4 sm:gap-5 items-center px-4 sm:px-6 py-4 border-t border-gray-100 bg-ditto-light-grey/40"
          >
            <span class="flex items-center justify-center text-ditto-subtext">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
            </span>
            <div class="min-w-0">
              <p class="text-sm font-medium text-ditto-text">{{ child.name }}</p>
              <p v-if="child.detail" class="text-sm text-ditto-subtext">{{ child.detail }}</p>
            </div>
            <p class="text-sm font-medium text-ditto-text tabular-nums text-right whitespace-nowrap">{{ formatOrderMoney(child.price) }}</p>
          </div>
        </template>
      </section>

      <!-- ── Summary ── -->
      <aside class="lg:sticky lg:top-24 bg-white rounded-2xl border border-gray-200">
        <div class="p-6">
          <h2 class="font-satoshi font-black text-lg tracking-[-0.02em] text-ditto-text">Summary</h2>
          <dl class="mt-5 space-y-3 text-sm">
            <div class="flex items-baseline justify-between gap-4">
              <dt class="text-ditto-subtext">Subtotal</dt>
              <dd class="text-ditto-text tabular-nums">{{ formatOrderMoney(subtotal) }}</dd>
            </div>
            <div v-if="order.discount" class="flex items-baseline justify-between gap-4">
              <dt class="text-ditto-subtext">Discount ({{ order.discount.code }})</dt>
              <dd class="text-[#0f8a4f] tabular-nums">−£{{ order.discount.amount.toFixed(2) }}</dd>
            </div>
            <div v-if="order.credit" class="flex items-baseline justify-between gap-4">
              <dt class="text-ditto-subtext">Account credit</dt>
              <dd class="text-[#0f8a4f] tabular-nums">−£{{ order.credit.toFixed(2) }}</dd>
            </div>
            <div class="flex items-center justify-between gap-4 border-t border-gray-200 pt-4 !mt-4">
              <dt class="text-ditto-subtext">Total</dt>
              <dd class="font-satoshi font-black text-2xl tracking-[-0.03em] text-ditto-text tabular-nums">{{ formatOrderMoney(total) }}</dd>
            </div>
          </dl>
        </div>

        <div class="border-t border-gray-200 p-6">
          <template v-if="order.payment">
            <h3 class="text-sm font-semibold text-ditto-text mb-3">Payment</h3>
            <div class="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 mb-4">
              <span class="w-11 h-7 rounded-md border border-gray-200 flex items-center justify-center text-[9px] font-bold tracking-wide text-ditto-text flex-shrink-0">{{ order.payment.brand }}</span>
              <div class="min-w-0">
                <p class="text-sm font-medium text-ditto-text truncate">{{ order.payment.label }}</p>
                <p class="text-xs text-ditto-subtext">{{ paidLine }}</p>
              </div>
            </div>
          </template>
          <p class="text-sm text-ditto-subtext leading-relaxed">
            Questions about this order? Quote reference #{{ order.id }} when you
            <button @click="$emit('support')" class="text-ditto-purple font-medium hover:underline">contact support</button>.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import StatusPill from '../../components/common/StatusPill.vue'
import { orderStatusMeta, orderSubtotal, orderTotal, formatOrderMoney, formatOrderDate, formatOrderTime, type Order } from '../../data/orderHistoryMockData'

const props = defineProps<{ order: Order }>()
defineEmits<{ (e: 'back'): void; (e: 'support'): void }>()

const meta = computed(() => orderStatusMeta[props.order.status])
const subtotal = computed(() => orderSubtotal(props.order))
const total = computed(() => orderTotal(props.order))

const paidLine = computed(() => {
  const date = formatOrderDate(props.order.placed)
  return props.order.status === 'failed' ? `Charged ${date} · under review` : `Paid ${date}`
})

// Tinted inline notices: literal hex tints (var()-based colours can't take alpha)
const tints = {
  info: { box: 'border-[#287ef7]/30 bg-[#287ef7]/10', icon: 'text-[#1e63c4]' },
  warning: { box: 'border-[#f5c451]/70 bg-[#fdf1cc]', icon: 'text-[#92400e]' },
  neutral: { box: 'border-gray-200 bg-ditto-light-grey', icon: 'text-ditto-subtext' },
  danger: { box: 'border-[#ee404c]/30 bg-[#ee404c]/10', icon: 'text-[#d92121]' },
}

const notice = computed(() => {
  switch (props.order.status) {
    case 'processing':
      return { ...tints.info, title: 'We’re setting up your order', body: 'Everything in this order will be ready once we’ve finished. You don’t need to do anything.' }
    case 'partially_refunded':
      return { ...tints.warning, title: 'Part of this order has been refunded', body: 'The refund goes back to the payment method you used. It can take a few working days to show on your statement.' }
    case 'refunded':
      return { ...tints.neutral, title: 'This order has been refunded', body: 'The full amount goes back to the payment method you used. Contact support if you have questions about this refund.' }
    case 'failed':
      return { ...tints.danger, title: 'We couldn’t finish setting up this order', body: 'We’ve been notified and are looking into it. Contact support if you need an update.' }
    case 'cancelled':
      return { ...tints.neutral, title: 'This order was cancelled', body: 'Nothing in this order was set up. Contact support if you have questions.' }
    default:
      return null
  }
})
</script>
