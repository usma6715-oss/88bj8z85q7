/** 앱 전체에서 쓰는 타입 정의 */

export type Region = 'KR' | 'US'
export type Period = '24h' | '7d' | '30d' | '90d' | 'all'
/** 꿀통 찾기 결과 보기: 영상 / 채널별 */
export type Tab = 'videos' | 'channels'
/** 상단 메뉴: finder = 꿀통 찾기, studio = 자동화 */
export type AppView = 'finder' | 'studio'

/** 꿀통 찾기가 다루는 쇼츠 한 건 */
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
  /** 재생 시간(초) */
  durationSec?: number
  /** 채널 영상 1개당 평균 조회수 = 채널 총조회수 ÷ 영상 수 */
  channelAvgViews?: number | null
  /** 채널 개설일(ISO) */
  channelCreatedAt?: string | null
  /** 채널 전체 영상 수 */
  channelVideoCount?: number | null
}

/** 결과를 채널 단위로 묶은 요약 (채널 보기) */
export interface ChannelSummary {
  channelId: string
  channelName: string
  subscriberCount: number | null
  channelAvgViews: number | null
  channelCreatedAt: string | null
  channelVideoCount: number | null
  hits: ShortVideo[]
  totalViews: number
  bestMultiplier: number | null
}

export interface Filters {
  query: string
  region: Region
  period: Period
  /** 구독자 상한. 0 = 전체 */
  maxSubs: number
}

/** ── 자동화 (벤치마킹 → 새 랭킹 쇼츠 제작) ───────────────── */

export interface StudioConfig {
  /** 벤치마킹할 참고 영상 링크 */
  url: string
  title: string
  channel: string
  sourceViews: number | null
  sourceSubs: number | null
  /** 내가 만들 랭킹 쇼츠 주제 */
  topic: string
  /** TOP 몇 개 */
  count: number
  /** 순위 항목(1위부터). 비어 있으면 Claude Code가 조사해서 채움 */
  items: string[]
  /** 추가 요청(선택) */
  memo: string
}
