// Order history mock data (DWP-13591). Shapes follow the payments service
// order: top-level items, each with optional child items, plus the summary
// adjustments (discount code, account credit) and the payment used.

export type OrderStatus = 'completed' | 'processing' | 'partially_refunded' | 'refunded' | 'failed' | 'cancelled'

export interface OrderChildItem {
  name: string
  detail?: string
  price: number
}

export interface OrderItem {
  title: string
  kind: string
  detail?: string
  /** Release artwork, or a suite icon for promotions and services */
  image: string
  imageKind: 'artwork' | 'icon'
  price: number
  children: OrderChildItem[]
}

export interface OrderPayment {
  brand: 'VISA' | 'MC' | 'PayPal'
  label: string
}

export interface Order {
  id: string
  /** ISO date-time the order was placed */
  placed: string
  status: OrderStatus
  items: OrderItem[]
  discount?: { code: string; amount: number }
  credit?: number
  payment?: OrderPayment
}

export const orderStatusMeta: Record<OrderStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  completed: { label: 'Completed', variant: 'success' },
  processing: { label: 'Processing', variant: 'info' },
  partially_refunded: { label: 'Partly refunded', variant: 'warning' },
  refunded: { label: 'Refunded', variant: 'neutral' },
  failed: { label: 'Failed', variant: 'danger' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
}

// Status filter groups: Refunded includes partly refunded, Failed includes cancelled
export const orderStatusFilters: { key: string; label: string; statuses: OrderStatus[] | null }[] = [
  { key: 'all', label: 'All statuses', statuses: null },
  { key: 'completed', label: 'Completed', statuses: ['completed'] },
  { key: 'processing', label: 'Processing', statuses: ['processing'] },
  { key: 'refunded', label: 'Refunded', statuses: ['refunded', 'partially_refunded'] },
  { key: 'failed', label: 'Failed', statuses: ['failed', 'cancelled'] },
]

const art = (n: number) => `/images/image 1${n ? `-${n}` : ''}.png`
const visa: OrderPayment = { brand: 'VISA', label: 'Visa ending 4242' }
const paypal: OrderPayment = { brand: 'PayPal', label: 'goldenboy@example.com' }

const release = (title: string, kind: string, releaseDate: string, artIndex: number, children: OrderChildItem[] = []): OrderItem => ({
  title, kind, detail: releaseDate, image: art(artIndex), imageKind: 'artwork', price: 0, children,
})

const priority: OrderChildItem = { name: 'Priority distribution', price: 19.99 }
const preRelease = (date: string): OrderChildItem => ({ name: 'Pre-release', detail: date, price: 14.99 })
const beatport: OrderChildItem = { name: 'Beatport', price: 9.99 }

const recent: Order[] = [
  {
    id: '418237', placed: '2026-11-21T14:32:00', status: 'processing',
    items: [
      release('Midnight Drive', 'Single', '12 Dec 2026', 0, [priority, preRelease('28 Nov 2026'), beatport]),
      { title: 'Chartbreaker', kind: 'Promotion', detail: 'Playlist pitching for Midnight Drive', image: '/img/suite/playlisting.svg', imageKind: 'icon', price: 20, children: [] },
    ],
    discount: { code: 'SPRING20', amount: 12.99 }, credit: 10, payment: visa,
  },
  {
    id: '417902', placed: '2026-11-14T09:05:00', status: 'completed',
    items: [{ title: 'Chartbreaker', kind: 'Promotion', detail: 'Playlist pitching for Glass Houses', image: '/img/suite/playlisting.svg', imageKind: 'icon', price: 20, children: [] }],
    payment: paypal,
  },
  {
    id: '415120', placed: '2026-10-30T17:48:00', status: 'partially_refunded',
    items: [release('Glass Houses', 'EP', '20 Nov 2026', 1, [priority])],
    payment: visa,
  },
  {
    id: '409876', placed: '2026-09-02T11:20:00', status: 'completed',
    items: [release('Summer Static', 'Single', '25 Sep 2026', 2, [preRelease('11 Sep 2026')])],
    payment: visa,
  },
  {
    id: '405551', placed: '2026-07-18T20:11:00', status: 'failed',
    items: [{ title: 'Beatport upload', kind: 'Service', detail: 'For Low Tide', image: '/img/suite/distro.svg', imageKind: 'icon', price: 9.99, children: [] }],
    payment: visa,
  },
  {
    id: '398004', placed: '2026-03-11T13:02:00', status: 'completed',
    items: [release('Low Tide', 'Album', '03 Apr 2026', 3, [priority, preRelease('20 Mar 2026')])],
    payment: paypal,
  },
  {
    id: '377410', placed: '2025-12-05T16:40:00', status: 'refunded',
    items: [release('Northern Lights', 'Single', '19 Dec 2025', 4, [priority])],
    payment: visa,
  },
  {
    id: '352178', placed: '2025-06-22T10:15:00', status: 'completed',
    items: [release('First Light', 'Single', '11 Jul 2025', 0)],
  },
]

// Older orders so pagination has something to page through (23 in total)
const olderSeed: [string, string, string, string, OrderStatus, 'priority' | 'pre' | 'free'][] = [
  ['348815', '2025-05-30T12:10:00', 'Paper Planes', 'Single', 'completed', 'priority'],
  ['341209', '2025-04-12T18:22:00', 'Harbour Lights', 'EP', 'completed', 'pre'],
  ['336540', '2025-03-03T08:45:00', 'Slow Motion', 'Single', 'cancelled', 'priority'],
  ['329981', '2025-01-19T15:30:00', 'Afterglow', 'Single', 'completed', 'free'],
  ['318774', '2024-12-07T19:05:00', 'Winter Hours', 'Album', 'completed', 'priority'],
  ['312060', '2024-11-01T10:50:00', 'Static Bloom', 'Single', 'completed', 'pre'],
  ['305417', '2024-09-21T14:14:00', 'Coastline', 'Single', 'completed', 'free'],
  ['299032', '2024-08-09T09:38:00', 'Neon Rain', 'EP', 'refunded', 'priority'],
  ['291655', '2024-06-28T21:02:00', 'Golden Hour', 'Single', 'completed', 'priority'],
  ['284390', '2024-05-17T11:27:00', 'Undertow', 'Single', 'completed', 'free'],
  ['277108', '2024-04-05T16:09:00', 'Signal Fire', 'Single', 'completed', 'pre'],
  ['270846', '2024-03-14T13:55:00', 'Half Light', 'EP', 'completed', 'priority'],
  ['263512', '2024-02-22T17:31:00', 'Open Road', 'Single', 'completed', 'free'],
  ['256097', '2024-01-30T08:20:00', 'Quiet Storm', 'Single', 'completed', 'pre'],
  ['249731', '2024-01-08T12:44:00', 'Day One', 'Single', 'completed', 'free'],
]

// Fixed three-letter months (en-GB locale output gives "Sept")
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayMonthYear = (d: Date) => `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`

const shortDate = (iso: string, addDays: number) => {
  const d = new Date(iso)
  d.setDate(d.getDate() + addDays)
  return dayMonthYear(d)
}

const older: Order[] = olderSeed.map(([id, placed, title, kind, status, extra], i) => ({
  id, placed, status,
  items: [release(title, kind, shortDate(placed, 21), i % 5,
    extra === 'priority' ? [priority] : extra === 'pre' ? [preRelease(shortDate(placed, 7))] : [])],
  payment: extra === 'free' ? undefined : i % 3 === 0 ? paypal : visa,
}))

export const orders: Order[] = [...recent, ...older]

export const orderSubtotal = (o: Order) =>
  o.items.reduce((sum, item) => sum + item.price + item.children.reduce((s, c) => s + c.price, 0), 0)

export const orderTotal = (o: Order) =>
  Math.max(0, orderSubtotal(o) - (o.discount?.amount ?? 0) - (o.credit ?? 0))

/** Zero shows as "Free", never £0.00 */
export const formatOrderMoney = (n: number) => (n === 0 ? 'Free' : `£${n.toFixed(2)}`)

export const formatOrderDate = (iso: string) => dayMonthYear(new Date(iso))

export const formatOrderTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
