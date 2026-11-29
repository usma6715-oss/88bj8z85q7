import type { Period, ShortVideo } from '../types'

/** 떡상 배수 = 조회수 ÷ 구독자 수. 구독자 수 비공개면 null */
export function multiplier(v: Pick<ShortVideo, 'viewCount' | 'subscriberCount'>): number | null {
  if (!v.subscriberCount || v.subscriberCount <= 0) return null
  return v.viewCount / v.subscriberCount
}

/** 참여율 = (좋아요 + 댓글) ÷ 조회수 */
export function engagementRate(
  v: Pick<ShortVideo, 'likeCount' | 'commentCount' | 'viewCount'>,
): number | null {
  if (!v.viewCount || v.viewCount <= 0) return null
  return (v.likeCount + v.commentCount) / v.viewCount
}

/** 1,234 → "1,234" / 12,000 → "1.2만" / 120,000,000 → "1.2억" */
export function formatCount(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '-'
  if (n >= 100_000_000) {
    const v = n / 100_000_000
    return `${trimZero(v.toFixed(1))}억`
  }
  if (n >= 10_000) {
    const v = n / 10_000
    return `${trimZero(v >= 100 ? Math.round(v).toString() : v.toFixed(1))}만`
  }
  return n.toLocaleString('ko-KR')
}

/** 42.53 → "42.5x", 12.0 → "12x" */
export function formatMultiplier(m: number | null): string {
  if (m == null || !Number.isFinite(m)) return '집계 불가'
  if (m >= 100) return `${Math.round(m)}x`
  return `${trimZero(m.toFixed(1))}x`
}

export function formatPercent(rate: number | null): string {
  if (rate == null || !Number.isFinite(rate)) return '-'
  return `${(rate * 100).toFixed(1)}%`
}

function trimZero(s: string): string {
  return s.replace(/\.0$/, '')
}

/** 떡상 배수 구간별 배지 색상 */
export function multiplierTone(m: number | null): 'fire' | 'hot' | 'warm' | 'cool' {
  if (m == null) return 'cool'
  if (m >= 50) return 'fire'
  if (m >= 10) return 'hot'
  if (m >= 3) return 'warm'
  return 'cool'
}

export function formatRelativeDate(iso: string): string {
  const t = new Date(iso).getTime()
  if (!Number.isFinite(t)) return '-'
  const diff = Date.now() - t
  const min = Math.floor(diff / 60_000)
  if (min < 60) return `${Math.max(min, 1)}분 전`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour}시간 전`
  const day = Math.floor(hour / 24)
  if (day < 7) return `${day}일 전`
  const week = Math.floor(day / 7)
  if (week < 5) return `${week}주 전`
  const month = Math.floor(day / 30)
  if (month < 12) return `${month}개월 전`
  return `${Math.floor(day / 365)}년 전`
}

export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '-'
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}.${m}.${day}`
}

/** 기간 프리셋 → publishedAfter(ISO). 'all'이면 undefined */
export function publishedAfterISO(period: Period): string | undefined {
  const d = publishedAfterDate(period)
  return d ? d.toISOString() : undefined
}

export function publishedAfterDate(period: Period): Date | undefined {
  const now = Date.now()
  const DAY = 24 * 60 * 60 * 1000
  switch (period) {
    case '24h':
      return new Date(now - DAY)
    case '7d':
      return new Date(now - 7 * DAY)
    case '30d':
      return new Date(now - 30 * DAY)
    case '90d':
      return new Date(now - 90 * DAY)
    case 'all':
    default:
      return undefined
  }
}

/** ISO 8601 재생시간(PT1M3S) → 초 */
export function isoDurationToSeconds(duration?: string): number {
  if (!duration) return 0
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(duration)
  if (!m) return 0
  return (
    Number(m[1] ?? 0) * 86_400 +
    Number(m[2] ?? 0) * 3_600 +
    Number(m[3] ?? 0) * 60 +
    Number(m[4] ?? 0)
  )
}

export const PERIOD_LABELS: Record<Period, string> = {
  '24h': '최근 24시간',
  '7d': '최근 7일',
  '30d': '최근 30일',
  '90d': '최근 90일',
  all: '전체 기간',
}

export const REGION_LABELS = {
  KR: '한국 (KO)',
  US: '글로벌 · 미국 (EN)',
} as const

export const SORT_LABELS = {
  multiplier: '떡상 배수순',
  views: '조회수순',
  subs: '구독자 적은 순',
  newest: '최신순',
  engagement: '참여율순',
} as const
