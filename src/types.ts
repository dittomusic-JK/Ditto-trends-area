export type ViewType = 'metrics' | 'releases' | 'tracks' | 'playlists' | 'audience' | 'source' | 'videos'

export type TrendsType = 'streaming' | 'download' | 'fingerprint' | 'content' | 'preorder'

export interface Filter {
  id: string
  type: 'label' | 'artist' | 'release' | 'track' | 'country' | 'store' | 'video' | 'videoType' | 'platform'
  label: string
  value: string
}

export interface StatsCard {
  id: string
  title: string
  value: string | number
  change?: number // percentage change
  icon?: string
  iconType?: 'broadcast' | 'clock' | 'store'
  storeIcon?: string // for "Best Store" card
  storeName?: string
}

export interface PerformanceDataPoint {
  day: string
  current: number
  previous: number
}

export interface StoreSeriesPoint {
  total: number
  date: string
}

export interface Store {
  id: string
  name: string
  icon: string
  proportion: number // percentage
  streams: number
  series?: StoreSeriesPoint[] // daily breakdown
}

export interface Release {
  id: string
  rank: number
  title: string
  artwork: string
  trackCount: number
  artist: string
  artists?: string[] // for multiple artists
  streams: number
  uniqueListeners: number
  streamsPerListener: number
}

export interface Track {
  id: string
  rank: number
  title: string
  artwork: string
  releaseName: string
  artist: string
  artists?: string[]
  streams: number
  uniqueListeners: number
  streamsPerListener: number
}

export interface PlaylistTrack {
  id: string
  name: string
  artist: string
  streams: number
  addDate: string
  streamsSince?: number
  skipRate: number
}

export interface Playlist {
  id: string
  rank: number
  name: string
  artwork: string
  trackCount: number
  streams: number
  followers: number | null
  curator: string
  skipRate: number
  tracks?: PlaylistTrack[]
  isExpanded?: boolean
}

export interface GenderData {
  male: number
  female: number
}

export interface AgeRangeData {
  range: string
  total: number
  male: number
  female: number
}

export interface CountryData {
  rank: number
  country: string
  ratio: number
  streams: number
  code?: string // ISO country code
}

export interface CityData {
  rank: number
  city: string
  streams: number
  proportion?: number
  country?: string
}

export interface GenderTrendPoint {
  date: string
  male: number
  female: number
}

export interface AudienceData {
  gender: GenderData
  genderTrend?: GenderTrendPoint[]
  ageRanges: AgeRangeData[]
  countries: CountryData[]
  cities: CityData[]
}

export interface MetricsData {
  stats: StatsCard[]
  performance: PerformanceDataPoint[]
  stores: Store[]
}

export interface DateRange {
  start: string
  end: string
}

// Source/Origin data types
export interface SourceTrendPoint {
  date: string
  value: number
}

export interface SourceData {
  id: string
  name: string
  icon: string
  proportion: number
  streams: number
  breakdown?: {
    user?: number
    automated?: number
    editorial?: number
  }
  trend?: SourceTrendPoint[]
}

export interface SourceViewData {
  sources: SourceData[]
  totalStreams: number
}

// Top-level app section
export type AppSection = 'home' | 'analytics' | 'royalties' | 'music' | 'music-builder' | 'artists' | 'publishing' | 'videos' | 'neighbouring-rights' | 'sync' | 'basket' | 'order-confirmation' | 'orders' | 'refer' | 'subscriptions' | 'we-are-live' | 'account' | 'patterns'

// Royalties types
export type RoyaltiesSectionType = 'sales' | 'collaborations' | 'reports' | 'payouts'
export type RoyaltiesViewType = 'overview' | 'releases' | 'tracks' | 'stores' | 'countries'

export interface RoyaltiesStatsCard {
  id: string
  title: string
  value: string
  change?: number
  icon: 'earnings' | 'average' | 'store' | 'streams'
  storeIcon?: string
  storeName?: string
}

export interface EarningsDataPoint {
  month: string
  total: number
  streams: number
  downloads: number
}

export interface StoreEarnings {
  id: string
  name: string
  icon: string
  earnings: number
  proportion: number
  color: string
}

export interface CountryEarnings {
  rank: number
  country: string
  code: string
  earnings: number
  proportion: number
}

export interface SalesBreakdown {
  type: string
  sales: number
  earnings: number
  icon: string
}

export interface ReleaseEarnings {
  id: string
  rank: number
  title: string
  artwork: string
  artist: string
  trackCount: number
  streams: number
  downloads: number
  earnings: number
}

export interface TrackEarnings {
  id: string
  rank: number
  title: string
  artwork: string
  artist: string
  releaseName: string
  streams: number
  downloads: number
  earnings: number
}
