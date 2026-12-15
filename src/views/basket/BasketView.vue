<template>
  <div class="basket-view relative">
    <GlobalSearch />
    <div class="basket-view__container">
      <h1 class="basket-view__title"><img src="/img/products/basket.svg" alt="" class="basket-view__title-mark" />Basket</h1>
      <p class="basket-view__subtitle">You're almost there! Checkout to confirm your releases.</p>

      <!-- Empty state -->
      <div v-if="basket.length === 0" class="basket-view__empty">
        <div class="basket-view__empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path d="M23.27 9.03c-.57-.66-1.39-1.03-2.27-1.03h-.09C20.42 3.51 16.6 0 11.98 0 7.37 0 3.55 3.51 3.05 8H3c-.87 0-1.69.38-2.26 1.03-.57.66-.83 1.53-.7 2.4l1.06 7.42A5.01 5.01 0 007.02 24h9.96a5.01 5.01 0 004.93-5.15l1.06-7.42c.12-.86-.14-1.73-.7-2.4z" fill="#e3e3ef"/>
          </svg>
        </div>
        <p class="basket-view__empty-title">Your basket is empty</p>
        <p class="basket-view__empty-sub">Add releases and services to get started.</p>
        <button class="basket-view__empty-btn" @click="emit('navigate', 'music')">
          Browse releases
        </button>
      </div>

      <!-- Two-column layout -->
      <div v-else class="basket-view__grid">
        <!-- Left: items table -->
        <div class="basket-view__main">
          <div class="basket-view__table">
            <div class="basket-view__header">
              <span></span>
              <span>Details</span>
              <span></span>
              <span class="basket-view__header--right">Price</span>
            </div>

            <BasketItemGroup
              v-for="item in basket"
              :key="item.release.id"
              :item="item"
              :eligible-vouchers="eligibleVouchersFor(item)"
              :applied-voucher="appliedVoucherOptionFor(item)"
              :freed-service-ids="freedServiceIdsFor(item)"
              @edit="handleEdit"
              @remove="handleRemoveClick"
              @apply-voucher="applyVoucher"
              @remove-voucher="removeVoucher"
            />
          </div>
        </div>

        <!-- Right: order summary sidebar -->
        <aside class="basket-view__sidebar">
          <div class="basket-view__summary">
            <h3 class="basket-view__summary-title">Summary</h3>
            <p class="basket-view__summary-meta">{{ summaryMeta }}</p>

            <!-- Discount code -->
            <DiscountCode
              v-if="subTotal > 0 || discount"
              :applied-discount="discount"
              @apply="applyDiscount"
              @remove="removeDiscount"
            />

            <!-- Account credit -->
            <AccountCredit
              v-if="credit.balance > 0 && subTotal > 0"
              :balance="credit.balance"
              :credit-applied="creditApplied"
              @apply="applyCredit"
              @remove="removeCredit"
            />

            <!-- Totals -->
            <div class="basket-view__totals">
              <div class="basket-view__total-row">
                <span>Sub Total</span>
                <span class="basket-view__total-value">€{{ subTotal.toFixed(2) }}</span>
              </div>
              <div v-if="voucherSavings > 0" class="basket-view__total-row">
                <span>Voucher savings</span>
                <span class="basket-view__total-value basket-view__total-value--green">-€{{ voucherSavings.toFixed(2) }}</span>
              </div>
              <div v-if="discount" class="basket-view__total-row">
                <span>Discount ({{ discount.code }})</span>
                <span class="basket-view__total-value basket-view__total-value--green">-€{{ discountAmount.toFixed(2) }}</span>
              </div>
              <div v-if="creditApplied > 0" class="basket-view__total-row">
                <span>Credit Reduction</span>
                <span class="basket-view__total-value basket-view__total-value--green">-€{{ creditApplied.toFixed(2) }}</span>
              </div>
              <div class="basket-view__total-row basket-view__total-row--final">
                <span>Total</span>
                <span class="basket-view__total-value basket-view__total-value--bold">€{{ totalPrice.toFixed(2) }}</span>
              </div>
            </div>

            <!-- Payment -->
            <div class="basket-view__payment-section">
              <PaymentOptions
                v-if="!isFreeOrder"
                @pay="handlePay"
                @bypass="handleCheckout"
              />
              <div v-else class="basket-view__free-checkout">
                <button class="btn btn-primary btn-block" @click="handleCheckout">Confirm Order</button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <!-- Remove confirmation modal -->
    <RemoveConfirmModal
      :visible="removeModal.visible"
      :release-title="removeModal.title"
      @confirm="confirmRemove"
      @cancel="removeModal.visible = false"
    />

    <!-- Admin: demo state toggles -->
    <div class="basket-view__admin">
      <span class="basket-view__admin-label">Demo:</span>
      <button class="basket-view__admin-btn" @click="loadFreeBasket">Free basket</button>
      <button class="basket-view__admin-btn" @click="loadPaidBasket">Paid basket</button>
      <button class="basket-view__admin-btn" @click="loadVoucherBasket(1)">1 voucher</button>
      <button class="basket-view__admin-btn" @click="loadVoucherBasket(2)">2 vouchers</button>
      <button class="basket-view__admin-btn" @click="loadVideoBasket">Video release</button>
    </div>

    <!-- Toast -->
    <Toast
      :visible="toastVisible"
      :message="toastMessage"
      :type="toastType"
      @close="toastVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue'
import { useBasketStore } from '../../composables/useBasketStore'
import BasketItemGroup from '../../components/basket/BasketItemGroup.vue'
import DiscountCode from '../../components/basket/DiscountCode.vue'
import AccountCredit from '../../components/basket/AccountCredit.vue'
import PaymentOptions from '../../components/basket/PaymentOptions.vue'
import RemoveConfirmModal from '../../components/basket/RemoveConfirmModal.vue'
import Toast from '../../components/ui/Toast.vue'
import GlobalSearch from '../../components/layout/GlobalSearch.vue'

const emit = defineEmits<{
  navigate: [section: 'order-confirmation' | 'music']
}>()

const {
  basket, discount, credit, subTotal, discountAmount, creditApplied,
  voucherSavings, totalPrice, isFreeOrder, removeRelease, applyDiscount, removeDiscount,
  applyCredit, removeCredit, applyVoucher, removeVoucher,
  eligibleVouchersFor, appliedVoucherOptionFor, freedServiceIdsFor,
  loadPaidBasket, loadFreeBasket, loadVoucherBasket, loadVideoBasket, checkout,
  toastMessage, toastType, toastVisible, showToast
} = useBasketStore()

onMounted(() => {
  const demo = new URLSearchParams(window.location.search).get('demo')
  if (demo === 'paid') loadPaidBasket()
  else if (demo === 'free') loadFreeBasket()
  else if (demo === 'voucher') loadVoucherBasket(1)
  else if (demo === 'vouchers') loadVoucherBasket(2)
  else if (demo === 'video') loadVideoBasket()
})

const serviceCount = computed(() =>
  basket.value.reduce((sum, basketItem) => sum + basketItem.services.length, 0)
)

// "1 release · 1 video · 3 services": only the parts the basket actually has
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const summaryMeta = computed(() => {
  const videos = basket.value.filter(i => i.release.kind === 'video').length
  const releases = basket.value.length - videos
  return [
    releases ? plural(releases, 'release') : '',
    videos ? plural(videos, 'video') : '',
    serviceCount.value ? plural(serviceCount.value, 'service') : '',
  ].filter(Boolean).join(' · ')
})

const removeModal = reactive({
  visible: false,
  releaseId: '',
  title: '',
})

function handleEdit(releaseId: string) {
  const isVideo = basket.value.find(i => i.release.id === releaseId)?.release.kind === 'video'
  showToast(`Navigating to ${isVideo ? 'Video' : 'Release'} Builder for release ${releaseId}…`, 'info')
}

function handleRemoveClick(releaseId: string) {
  const item = basket.value.find(i => i.release.id === releaseId)
  if (item) {
    removeModal.releaseId = releaseId
    removeModal.title = item.release.title
    removeModal.visible = true
  }
}

function confirmRemove() {
  removeRelease(removeModal.releaseId)
  removeModal.visible = false
}

function handlePay(_method: 'card' | 'paypal') {
  // Simulate payment → checkout
  handleCheckout()
}

function handleCheckout() {
  checkout()
  emit('navigate', 'order-confirmation')
}
</script>

<style lang="scss" scoped>
.basket-view {
  padding: 1.5rem 1.5rem 2.5rem;

  @media (max-width: 768px) {
    padding: 0.75rem 0.25rem 1.5rem;
  }

  &__container {
    max-width: 80rem;
    margin: 0 auto;
  }

  // Canonical page header: Satoshi 900, -0.03em tracking, 42px at desktop
  &__title {
    font-size: 1.25rem;
    font-weight: 900;
    font-family: $font-satoshi;
    letter-spacing: -0.03em;
    color: var(--ditto-colors-light-dark-ditto-text-fill);
    line-height: 1.15;
    margin-bottom: 0.25rem;

    @media (min-width: $breakpoint-sm) {
      font-size: 1.875rem;
    }
    @media (min-width: $breakpoint-lg) {
      font-size: 2.625rem;
    }
  }

  &__subtitle {
    font-size: 0.8125rem;
    font-weight: 500;
    font-family: $font-satoshi;
    color: var(--ditto-grey);
    margin-bottom: 1.25rem;
  }

  &__empty {
    text-align: center;
    padding: 3.5rem 1.5rem;
    background: var(--ditto-colors-light-dark-ditto-background-white);
    border-radius: $radius-card;
    border: 1px solid var(--light-grey);
    box-shadow: $shadow-card;
    max-width: 28rem;
    margin: 0 auto;
  }

  &__empty-icon {
    margin-bottom: 1rem;
    opacity: 0.6;
  }

  &__empty-title {
    font-size: 1.1rem;
    font-weight: 700;
    font-family: $font-poppins;
    color: var(--blue);
    margin-bottom: 0.3rem;
  }

  &__empty-sub {
    font-size: 0.82rem;
    font-weight: 500;
    font-family: $font-satoshi;
    color: var(--ditto-grey);
    margin-bottom: 1.25rem;
  }

  &__empty-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 2.5rem;
    padding: 0 1.5rem;
    border-radius: 999px;
    border: 1px solid #111;
    background: #111;
    color: #fff;
    font-size: 0.8rem;
    font-weight: 700;
    font-family: $font-satoshi;
    cursor: pointer;
    transition: opacity 0.15s;

    &:hover { opacity: 0.9; }
  }

  // Two-column grid
  &__grid {
    display: grid;
    grid-template-columns: 1fr 22.5rem;
    gap: 1.25rem;
    align-items: start;

    @media (max-width: $breakpoint-lg) {
      grid-template-columns: 1fr;
    }
  }

  &__main {
    min-width: 0; // prevent grid blowout
  }

  &__table {
    background: var(--ditto-colors-light-dark-ditto-background-white);
    border-radius: 1rem;
    border: 1px solid #e7e7f1;
    overflow: hidden;
  }

  &__header {
    display: grid;
    grid-template-columns: 3.5rem 1fr auto 5.5rem;
    padding: 0.8rem 1rem;
    background: var(--ditto-colors-light-dark-ditto-background-white);
    border-bottom: 1px solid #ececf5;
    font-size: 0.6875rem;
    font-weight: 600;
    font-family: $font-satoshi;
    color: #7c7c92;
    letter-spacing: 0.03em;
    gap: 0.5rem;

    @media (max-width: 768px) {
      display: none;
    }

    &--right {
      text-align: right;
    }
  }

  // Sidebar
  &__sidebar {
    @media (min-width: $breakpoint-lg) {
      position: sticky;
      top: 1rem;
    }
  }

  &__summary {
    background: var(--ditto-colors-light-dark-ditto-background-white);
    border-radius: 1rem;
    border: 1px solid #e7e7f1;
    overflow: hidden;
  }

  &__summary-title {
    font-size: 1.25rem;
    font-weight: 600;
    font-family: $font-satoshi;
    color: var(--blue);
    padding: 1.2rem 1.2rem 0.2rem;
  }

  &__summary-meta {
    padding: 0 1.2rem 0.9rem;
    font-size: 0.75rem;
    font-weight: 500;
    font-family: $font-satoshi;
    color: var(--ditto-grey);
    border-bottom: 1px solid #ececf5;
  }

  &__totals {
    padding: 0.9rem 1.2rem 1.1rem;
  }

  &__total-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 0.4rem 0;
    font-size: 0.8125rem;
    font-weight: 500;
    font-family: $font-satoshi;
    color: var(--ditto-grey);

    &--final {
      border-top: 1px solid #ececf5;
      margin-top: 0.65rem;
      padding-top: 0.85rem;
    }
  }

  &__total-value {
    font-weight: 500;
    color: var(--blue);

    &--green {
      color: #1b8f5f;
    }

    &--bold {
      font-weight: 700;
      font-size: 1.125rem;
    }
  }

  &__payment-section {
    border-top: 1px solid #ececf5;
  }

  &__free-checkout {
    padding: 1rem 1.2rem 1.2rem;

    .btn {
      border-radius: 999px;
      height: 2.9rem;
      font-size: 0.875rem;
      font-weight: 700;
      background: #111;
      border-color: #111;
    }
  }

  &__admin {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px dashed #d8d8e8;
  }

  &__admin-label {
    font-size: 0.7rem;
    font-weight: 600;
    font-family: $font-satoshi;
    color: #8888a0;
  }

  &__admin-btn {
    padding: 0.3rem 0.7rem;
    border: 1px dashed #c8c8dd;
    border-radius: 999px;
    background: none;
    color: #8888a0;
    font-size: 0.68rem;
    font-weight: 500;
    font-family: $font-satoshi;
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;

    &:hover {
      color: #5f5f77;
      border-color: #a8a8c0;
    }
  }
}

.basket-view__title-mark { height: 2.5rem; width: auto; display: inline-block; vertical-align: middle; margin: -0.25rem 0.75rem 0 0; }
@media (max-width: 640px) { .basket-view__title-mark { height: 2rem; margin-right: 0.5rem; } }
</style>
