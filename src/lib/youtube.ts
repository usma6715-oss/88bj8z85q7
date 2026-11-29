import type { Period, Region, ShortVideo } from '../types'
import { isoDurationToSeconds, publishedAfterISO } from './format'

const API_BASE = 'https://www.googleapis.com/youtube/v3'

export class YouTubeApiError extends Error {
  reason: string

  constructor(message: string, reason = '') {
    super(message)
    this.name = 'YouTubeApiError'
    this.reason = reason
  }
}

interface ApiErrorBody {
  error?: {
    code?: number
    message?: string
    errors?: Array<{ reason?: string; message?: string }>
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { signal })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    throw new YouTubeApiError('네트워크에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.', 'network')
  }

  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    body = null
  }

  if (!res.ok) {
    const err = (body as ApiErrorBody | null)?.error
    const reason = err?.errors?.[0]?.reason ?? ''
    if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') {
      throw new YouTubeApiError(
        '오늘의 YouTube API 할당량을 모두 사용했습니다. 무료 할당량은 하루 10,000 units이고 검색 1회에 100 units가 쓰입니다. 내일 다시 시도하거나 Google Cloud 콘솔에서 할당량을 늘려 주세요.',
        reason,
      )
    }
    if (reason === 'keyInvalid' || reason === 'API_KEY_INVALID' || reason === 'badRequest' || res.status === 400) {
      throw new YouTubeApiError(
        'API 키가 올바르지 않습니다. Google Cloud 콘솔에서 YouTube Data API v3가 사용 설정되어 있는지, 키를 정확히 복사했는지 확인해 주세요.',
        reason || 'invalidKey',
      )
    }
    if (reason === 'ipRefererBlocked' || reason === 'forbidden' || res.status === 403) {
      throw new YouTubeApiError(
        'API 키의 사용 제한(HTTP 리퍼러) 때문에 요청이 막혔습니다. 키 제한에서 이 사이트 주소를 허용하거나 제한을 "없음"으로 바꿔 주세요.',
        reason || 'forbidden',
      )
    }
    throw new YouTubeApiError(err?.message ?? `YouTube API 오류 (HTTP ${res.status})`, reason)
  }

  return body as T
}

/* ── 응답 타입(필요한 필드만) ───────────────────────── */

interface SearchListResponse {
  items?: Array<{
    id?: { videoId?: string }
    snippet?: { title?: string }
  }>
}

interface VideoListResponse {
  items?: Array<{
    id: string
    snippet?: {
      title?: string
      channelId?: string
      channelTitle?: string
      publishedAt?: string
      thumbnails?: Record<string, { url?: string } | undefined>
    }
    statistics?: {
      viewCount?: string
      likeCount?: string
      commentCount?: string
    }
    contentDetails?: { duration?: string }
  }>
}

interface ChannelListResponse {
  items?: Array<{
    id: string
    statistics?: {
      subscriberCount?: string
      hiddenSubscriberCount?: boolean
    }
  }>
}

/* ── 공개 API ──────────────────────────────────────── */

export interface SearchOptions {
  apiKey: string
  query: string
  region: Region
  period: Period
  signal?: AbortSignal
}

export interface SearchResult {
  videos: ShortVideo[]
  /** API가 돌려준 원본 후보 수 (쇼츠 60초 필터 전) */
  candidates: number
}

/**
 * search.list(쇼츠만) → videos.list(통계) → channels.list(구독자) 3단계.
 * 할당량: 검색 100 units + 영상/채널 조회 1 unit씩.
 */
export async function searchShorts(opts: SearchOptions): Promise<SearchResult> {
  const { apiKey, query, region, period, signal } = opts

  const searchParams = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoDuration: 'short',
    maxResults: '50',
    order: 'viewCount',
    regionCode: region === 'KR' ? 'KR' : 'US',
    relevanceLanguage: region === 'KR' ? 'ko' : 'en',
    key: apiKey,
  })
  const q = query.trim()
  if (q) searchParams.set('q', q)
  const publishedAfter = publishedAfterISO(period)
  if (publishedAfter) searchParams.set('publishedAfter', publishedAfter)

  const searchRes = await getJson<SearchListResponse>(
    `${API_BASE}/search?${searchParams.toString()}`,
    signal,
  )

  const ids = [
    ...new Set(
      (searchRes.items ?? [])
        .map((item) => item.id?.videoId)
        .filter((id): id is string => typeof id === 'string' && id.length > 0),
    ),
  ]
  if (ids.length === 0) return { videos: [], candidates: 0 }

  const videoParams = new URLSearchParams({
    part: 'snippet,statistics,contentDetails',
    id: ids.join(','),
    maxResults: '50',
    key: apiKey,
  })
  const videoRes = await getJson<VideoListResponse>(
    `${API_BASE}/videos?${videoParams.toString()}`,
    signal,
  )

  // videoDuration=short 는 4분 이하를 돌려주므로, 쇼츠 기준(60초 이하)으로 한 번 더 거른다.
  const items = (videoRes.items ?? []).filter((item) => {
    const seconds = isoDurationToSeconds(item.contentDetails?.duration)
    return seconds > 0 ? seconds <= 61 : false
  })

  const channelIds = [...new Set(items.map((item) => item.snippet?.channelId).filter(Boolean))] as string[]
  const subscribers = await fetchSubscribers(apiKey, channelIds, signal)

  const videos: ShortVideo[] = items.map((item) => {
    const snippet = item.snippet
    const stats = item.statistics
    const thumbs = snippet?.thumbnails
    const channelId = snippet?.channelId ?? ''
    return {
      id: item.id,
      title: snippet?.title ?? '(제목 없음)',
      channelId,
      channelName: snippet?.channelTitle ?? '',
      thumbnailUrl:
        thumbs?.medium?.url ?? thumbs?.high?.url ?? thumbs?.standard?.url ?? thumbs?.default?.url ?? null,
      publishedAt: snippet?.publishedAt ?? new Date().toISOString(),
      viewCount: toNumber(stats?.viewCount),
      likeCount: toNumber(stats?.likeCount),
      commentCount: toNumber(stats?.commentCount),
      subscriberCount: subscribers.get(channelId) ?? null,
      region,
    }
  })

  return { videos, candidates: items.length }
}

async function fetchSubscribers(
  apiKey: string,
  channelIds: string[],
  signal?: AbortSignal,
): Promise<Map<string, number | null>> {
  const map = new Map<string, number | null>()
  for (const chunk of chunkArray(channelIds, 50)) {
    if (chunk.length === 0) continue
    const params = new URLSearchParams({
      part: 'statistics',
      id: chunk.join(','),
      maxResults: '50',
      key: apiKey,
    })
    const res = await getJson<ChannelListResponse>(`${API_BASE}/channels?${params.toString()}`, signal)
    for (const ch of res.items ?? []) {
      map.set(ch.id, ch.statistics?.hiddenSubscriberCount ? null : toNumber(ch.statistics?.subscriberCount) || null)
    }
  }
  return map
}

function toNumber(value?: string): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

/** API 없이 키 형식만 가볍게 확인 (Google API 키는 보통 39자, AIza로 시작) */
export function looksLikeApiKey(key: string): boolean {
  return /^AIza[0-9A-Za-z_-]{30,}$/.test(key.trim())
}
