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
    const keyProblem =
      reason === 'keyInvalid' ||
      reason === 'API_KEY_INVALID' ||
      (res.status === 400 && /api key/i.test(err?.message ?? ''))
    if (keyProblem) {
      throw new YouTubeApiError(
        'API 키가 올바르지 않습니다. Google Cloud 콘솔에서 YouTube Data API v3가 사용 설정되어 있는지, 키를 정확히 복사했는지 확인해 주세요.',
        reason || 'invalidKey',
      )
    }
    if (reason === 'ipRefererBlocked' || reason === 'forbidden' || reason === 'accessNotConfigured') {
      if (reason === 'accessNotConfigured') {
        throw new YouTubeApiError(
          '이 API 키의 프로젝트에서 YouTube Data API v3가 꺼져 있습니다. Google Cloud 콘솔 → API 및 서비스 → 라이브러리에서 "사용"을 눌러 주세요.',
          reason,
        )
      }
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
  nextPageToken?: string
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
    snippet?: { publishedAt?: string }
    statistics?: {
      subscriberCount?: string
      hiddenSubscriberCount?: boolean
      viewCount?: string
      videoCount?: string
    }
  }>
}

interface ChannelInfo {
  subscriberCount: number | null
  avgViews: number | null
  createdAt: string | null
  videoCount: number | null
}

/** YouTube 쇼츠 최대 길이(2024.10 이후 3분). 경계값 여유 1초 */
export const SHORTS_MAX_SECONDS = 181

/* ── 공개 API ──────────────────────────────────────── */

export interface SearchOptions {
  apiKey: string
  query: string
  region: Region
  period: Period
  /** 다음 페이지(더 불러오기)용 토큰 */
  pageToken?: string
  signal?: AbortSignal
}

export interface SearchResult {
  videos: ShortVideo[]
  /** API가 돌려준 원본 후보 수 (쇼츠 길이 필터 전) */
  candidates: number
  /** 다음 페이지가 있으면 토큰 */
  nextPageToken: string | null
  /** 이번 검색에 쓴 할당량(units) */
  unitsUsed: number
}

/**
 * search.list(쇼츠만) → videos.list(통계) → channels.list(구독자·채널 평균) 3단계.
 * 할당량: 검색 100 units + 영상/채널 조회 1 unit씩.
 */
export async function searchShorts(opts: SearchOptions): Promise<SearchResult> {
  const { apiKey, query, region, period, pageToken, signal } = opts
  let unitsUsed = 0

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
  if (pageToken) searchParams.set('pageToken', pageToken)

  const searchRes = await getJson<SearchListResponse>(
    `${API_BASE}/search?${searchParams.toString()}`,
    signal,
  )
  unitsUsed += 100
  const nextPageToken = searchRes.nextPageToken ?? null

  const ids = [
    ...new Set(
      (searchRes.items ?? [])
        .map((item) => item.id?.videoId)
        .filter((id): id is string => typeof id === 'string' && id.length > 0),
    ),
  ]
  if (ids.length === 0) return { videos: [], candidates: 0, nextPageToken, unitsUsed }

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
  unitsUsed += 1

  // videoDuration=short 는 4분 미만을 돌려주므로, 쇼츠 최대 길이(3분) 기준으로 한 번 더 거른다.
  const items = (videoRes.items ?? []).filter((item) => {
    const seconds = isoDurationToSeconds(item.contentDetails?.duration)
    return seconds > 0 ? seconds <= SHORTS_MAX_SECONDS : false
  })

  const channelIds = [...new Set(items.map((item) => item.snippet?.channelId).filter(Boolean))] as string[]
  const { map: channels, calls } = await fetchChannels(apiKey, channelIds, signal)
  unitsUsed += calls

  const videos: ShortVideo[] = items.map((item) => {
    const snippet = item.snippet
    const stats = item.statistics
    const thumbs = snippet?.thumbnails
    const channelId = snippet?.channelId ?? ''
    const ch = channels.get(channelId)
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
      subscriberCount: ch?.subscriberCount ?? null,
      region,
      durationSec: isoDurationToSeconds(item.contentDetails?.duration),
      channelAvgViews: ch?.avgViews ?? null,
      channelCreatedAt: ch?.createdAt ?? null,
      channelVideoCount: ch?.videoCount ?? null,
    }
  })

  return { videos, candidates: items.length, nextPageToken, unitsUsed }
}

async function fetchChannels(
  apiKey: string,
  channelIds: string[],
  signal?: AbortSignal,
): Promise<{ map: Map<string, ChannelInfo>; calls: number }> {
  const map = new Map<string, ChannelInfo>()
  let calls = 0
  for (const chunk of chunkArray(channelIds, 50)) {
    if (chunk.length === 0) continue
    // snippet 을 같이 받아도 할당량은 1 unit 그대로 (채널 개설일용)
    const params = new URLSearchParams({
      part: 'snippet,statistics',
      id: chunk.join(','),
      maxResults: '50',
      key: apiKey,
    })
    const res = await getJson<ChannelListResponse>(`${API_BASE}/channels?${params.toString()}`, signal)
    calls += 1
    for (const ch of res.items ?? []) {
      const s = ch.statistics
      const videoCount = toNumber(s?.videoCount)
      const totalViews = toNumber(s?.viewCount)
      map.set(ch.id, {
        subscriberCount: s?.hiddenSubscriberCount ? null : toNumber(s?.subscriberCount) || null,
        avgViews: videoCount > 0 && totalViews > 0 ? totalViews / videoCount : null,
        createdAt: ch.snippet?.publishedAt ?? null,
        videoCount: videoCount || null,
      })
    }
  }
  return { map, calls }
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
