/** 앱 전체에서 쓰는 타입 정의 */

export type Region = 'KR' | 'US'
export type Period = '24h' | '7d' | '30d' | '90d' | 'all'
export type SortKey = 'multiplier' | 'views' | 'newest' | 'engagement' | 'subs'
export type ViewMode = 'card' | 'table'
export type Tab = 'all' | 'favorites'
export type AppView = 'finder' | 'studio'

/** 떡상 파인더가 다루는 쇼츠 한 건 */
export interface ShortVideo {
  id: string
  title: string
  channelId: string
  channelName: string
  /** null이면 데모 데이터(썸네일 자동 생성) */
  thumbnailUrl: string | null
  publishedAt: string
  viewCount: number
  likeCount: number
  commentCount: number
  /** null이면 구독자 수 비공개 */
  subscriberCount: number | null
  region: Region
  demo?: boolean
}

export interface FavoriteEntry {
  savedAt: string
  video: ShortVideo
}

export interface Filters {
  query: string
  region: Region
  period: Period
  /** 0 = 전체 */
  maxSubs: number
  /** 0 = 전체 */
  minViews: number
  /** 0 = 전체 */
  minMultiplier: number
  sort: SortKey
}

/** ── 쇼츠 제작 스튜디오 ───────────────────────────── */

export type TemplateId = 'two-line' | 'rank4'
export type GenreId = 'variety' | 'ranking' | 'story' | 'tips' | 'reaction'
export type LineRole = 'hook' | 'body' | 'comment' | 'cta'

export interface SubtitleLine {
  id: string
  start: string
  end: string
  role: LineRole
  text: string
}

export interface StudioConfig {
  url: string
  title: string
  channel: string
  templateId: TemplateId
  genreId: GenreId
  hook: string
  clipStart: string
  clipEnd: string
  autoHighlight: boolean
  burnSubtitles: boolean
  translateTo: 'none' | 'en' | 'ko'
  lines: SubtitleLine[]
  memo: string
}
