import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import FilterPanel from './components/FilterPanel'
import ShortCard from './components/ShortCard'
import ChannelList from './components/ChannelList'
import PreviewModal from './components/PreviewModal'
import Studio from './components/Studio'
import SettingsModal from './components/SettingsModal'
import { DemoBanner, EmptyState, ErrorState, FirstSearchCta, LoadingGrid } from './components/States'
import { SearchIcon, UsersIcon } from './components/Icons'
import { DEFAULT_QUERY, getDemoVideos } from './data/demo'
import { defaultStudioConfig } from './data/studio'
import { multiplier, publishedAfterDate } from './lib/format'
import { DAILY_QUOTA, addQuotaUsed, readQuotaUsed } from './lib/quota'
import { STORAGE_KEYS, readJson, readString, removeKey, writeJson, writeString } from './lib/storage'
import { YouTubeApiError, searchShorts } from './lib/youtube'
import type { AppView, ChannelSummary, Filters, Region, ShortVideo, StudioConfig, Tab } from './types'

const DEMO_VIDEOS = getDemoVideos()

/** "요즘 뜨는, 구독자 적은" 기본값: 최근 30일 · 구독자 10만 이하 · 한국 */
const DEFAULT_SCOPE: Omit<Filters, 'query'> = { region: 'KR', period: '30d', maxSubs: 100_000 }

function loadFilters(): Filters {
  const saved = readJson<Partial<Omit<Filters, 'query'>>>(STORAGE_KEYS.filters, {})
  const scope = { ...DEFAULT_SCOPE, ...saved }
  return { ...scope, query: DEFAULT_QUERY[scope.region] }
}

/** 구독자 대비 배수 높은 순 */
function byMultiplier(a: ShortVideo, b: ShortVideo): number {
  return (multiplier(b) ?? -1) - (multiplier(a) ?? -1)
}

/** 결과를 채널 단위로 묶기: 꿀통 영상이 많은 채널 → 구독자 대비가 큰 채널 순 */
function summarizeChannels(list: ShortVideo[]): ChannelSummary[] {
  const map = new Map<string, ChannelSummary>()
  for (const v of list) {
    const key = v.channelId || v.channelName
    let ch = map.get(key)
    if (!ch) {
      ch = {
        channelId: key,
        channelName: v.channelName,
        subscriberCount: v.subscriberCount,
        channelAvgViews: v.channelAvgViews ?? null,
        channelCreatedAt: v.channelCreatedAt ?? null,
        channelVideoCount: v.channelVideoCount ?? null,
        hits: [],
        totalViews: 0,
        bestMultiplier: null,
      }
      map.set(key, ch)
    }
    ch.hits.push(v)
    ch.totalViews += v.viewCount
    const m = multiplier(v)
    if (m != null && (ch.bestMultiplier == null || m > ch.bestMultiplier)) ch.bestMultiplier = m
  }
  return [...map.values()].sort(
    (a, b) => b.hits.length - a.hits.length || (b.bestMultiplier ?? 0) - (a.bestMultiplier ?? 0),
  )
}

export default function App() {
  /* ── 저장된 설정 ───────────────────────────── */
  const [apiKey, setApiKey] = useState<string>(() => readString(STORAGE_KEYS.apiKey) ?? '')
  const [filters, setFilters] = useState<Filters>(loadFilters)
  const [studio, setStudio] = useState<StudioConfig>(() => ({
    ...defaultStudioConfig(),
    ...readJson<Partial<StudioConfig>>(STORAGE_KEYS.studio, {}),
  }))

  /* ── 화면 상태 ─────────────────────────────── */
  const [view, setView] = useState<AppView>('finder')
  const [tab, setTab] = useState<Tab>('videos')
  const [apiResults, setApiResults] = useState<ShortVideo[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastSearchAt, setLastSearchAt] = useState<Date | null>(null)
  const [nextPageToken, setNextPageToken] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [quotaUsed, setQuotaUsed] = useState<number>(() => readQuotaUsed())
  const [preview, setPreview] = useState<ShortVideo | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsTab, setSettingsTab] = useState<'key' | 'guide'>('key')
  const [toast, setToast] = useState<string | null>(null)

  const isDemo = apiKey.trim() === ''
  const toastTimer = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }, [])

  const openSettings = (tabName: 'key' | 'guide') => {
    setSettingsTab(tabName)
    setSettingsOpen(true)
  }

  /* ── 저장 ─────────────────────────────────── */
  useEffect(() => {
    writeJson(STORAGE_KEYS.studio, studio)
  }, [studio])

  useEffect(() => {
    const { query: _query, ...scope } = filters
    writeJson(STORAGE_KEYS.filters, scope)
  }, [filters])

  /* ── 검색 ─────────────────────────────────── */
  const searchToken = useRef(0)
  const filtersRef = useRef(filters)
  filtersRef.current = filters
  // "더 찾기"가 같은 조건으로 이어지도록 마지막 검색어를 기억
  const lastQuery = useRef('')

  const runSearch = useCallback(
    async (queryOverride?: string) => {
      const key = apiKey.trim()
      if (!key) return
      const token = ++searchToken.current
      const current = filtersRef.current
      const query = queryOverride ?? current.query
      setLoading(true)
      setError(null)
      try {
        const result = await searchShorts({ apiKey: key, query, region: current.region, period: current.period })
        setQuotaUsed(addQuotaUsed(result.unitsUsed))
        if (token !== searchToken.current) return
        lastQuery.current = query
        setApiResults(result.videos)
        setNextPageToken(result.nextPageToken)
        setLastSearchAt(new Date())
      } catch (e) {
        if (token !== searchToken.current) return
        setApiResults([])
        setNextPageToken(null)
        setError(e instanceof YouTubeApiError ? e.message : '검색 중 알 수 없는 오류가 발생했어요. 잠시 후 다시 시도해 주세요.')
      } finally {
        if (token === searchToken.current) setLoading(false)
      }
    },
    [apiKey],
  )

  const loadMore = useCallback(async () => {
    const key = apiKey.trim()
    if (!key || !nextPageToken || loadingMore) return
    const token = searchToken.current
    const current = filtersRef.current
    setLoadingMore(true)
    try {
      const result = await searchShorts({
        apiKey: key,
        query: lastQuery.current,
        region: current.region,
        period: current.period,
        pageToken: nextPageToken,
      })
      setQuotaUsed(addQuotaUsed(result.unitsUsed))
      if (token !== searchToken.current) return
      setApiResults((prev) => {
        const seen = new Set((prev ?? []).map((v) => v.id))
        return [...(prev ?? []), ...result.videos.filter((v) => !seen.has(v.id))]
      })
      setNextPageToken(result.nextPageToken)
      showToast(`쇼츠 ${result.videos.length}개를 더 찾았어요`)
    } catch (e) {
      showToast(e instanceof YouTubeApiError ? e.message : '더 찾기에 실패했어요')
    } finally {
      setLoadingMore(false)
    }
  }, [apiKey, nextPageToken, loadingMore, showToast])

  // 키가 연결되면 한 번 자동 검색 (StrictMode 중복 호출 방지)
  const didAutoSearch = useRef(false)
  useEffect(() => {
    if (didAutoSearch.current) return
    if (apiKey.trim()) {
      didAutoSearch.current = true
      void runSearch()
    }
  }, [apiKey, runSearch])

  // 기간·지역을 바꾸면 다시 검색 (검색 1회 = 할당량 100 units)
  const lastScope = useRef(`${filters.region}|${filters.period}`)
  useEffect(() => {
    const scope = `${filters.region}|${filters.period}`
    if (lastScope.current === scope) return
    lastScope.current = scope
    if (apiKey.trim() && apiResults !== null) void runSearch()
  }, [filters.region, filters.period, apiKey, apiResults, runSearch])

  /* ── 데이터 ───────────────────────────────── */
  const source: ShortVideo[] = isDemo ? DEMO_VIDEOS : apiResults ?? []

  const visible = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const after = publishedAfterDate(filters.period)
    return source
      .filter((v) => {
        if (v.region !== filters.region) return false
        // 실시간 결과는 YouTube가 이미 키워드로 고른 것 → 글자 필터는 데모에서만
        if (isDemo && q && !`${v.title} ${v.channelName}`.toLowerCase().includes(q)) return false
        if (filters.maxSubs > 0 && (v.subscriberCount == null || v.subscriberCount > filters.maxSubs)) return false
        if (after && new Date(v.publishedAt) < after) return false
        return true
      })
      .sort(byMultiplier)
  }, [filters, source, isDemo])

  const channels = useMemo(() => summarizeChannels(visible), [visible])

  /* ── 핸들러 ───────────────────────────────── */
  const handleFilterChange = (patch: Partial<Filters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch }
      // 지역을 바꿀 때 검색어가 이전 지역 기본값이면 새 지역 기본값으로
      if (patch.region && patch.region !== prev.region) {
        const other: Region = prev.region
        if (prev.query.trim() === DEFAULT_QUERY[other]) next.query = DEFAULT_QUERY[patch.region]
      }
      return next
    })
  }

  const handleSaveKey = (key: string) => {
    const trimmed = key.trim()
    if (!trimmed) {
      setApiKey('')
      removeKey(STORAGE_KEYS.apiKey)
      setApiResults(null)
      setNextPageToken(null)
      setError(null)
      showToast('데모 모드로 바꿨어요')
      return
    }
    setApiKey(trimmed)
    writeString(STORAGE_KEYS.apiKey, trimmed)
    didAutoSearch.current = false
    showToast('API 키를 저장했어요 — 실제 쇼츠를 불러옵니다')
  }

  /** 꿀통 영상 → 자동화 탭으로 (구성 벤치마킹) */
  const handleBenchmark = (video: ShortVideo) => {
    setStudio((prev) => ({
      ...prev,
      url: video.demo ? '' : `https://www.youtube.com/shorts/${video.id}`,
      title: video.title,
      channel: video.channelName,
      sourceViews: video.viewCount,
      sourceSubs: video.subscriberCount,
    }))
    setView('studio')
    showToast('자동화 탭으로 옮겼어요 — 주제와 순위를 채워 보세요')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resultInfo = isDemo
    ? `샘플 ${visible.length}개 · 구독자 대비 배수가 높은 순`
    : apiResults === null
      ? null
      : `찾은 쇼츠 ${apiResults.length}개 중 조건에 맞는 ${visible.length}개 · ${
          lastSearchAt ? lastSearchAt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : ''
        } 기준 · 오늘 할당량 약 ${quotaUsed.toLocaleString('ko-KR')} / ${DAILY_QUOTA.toLocaleString('ko-KR')}`

  /* ── 렌더 ─────────────────────────────────── */
  return (
    <div className="min-h-screen pb-16">
      <Header
        view={view}
        onViewChange={setView}
        hasApiKey={!isDemo}
        onOpenSettings={() => openSettings('key')}
        onOpenGuide={() => openSettings('guide')}
      />

      <main className="mx-auto max-w-7xl space-y-3.5 px-4 py-4 sm:px-6">
        {view === 'studio' ? (
          <Studio
            config={studio}
            onChange={(patch) => setStudio((prev) => ({ ...prev, ...patch }))}
            onToast={showToast}
            onGoFinder={() => setView('finder')}
          />
        ) : (
          <>
            {isDemo && <DemoBanner onOpenSettings={() => openSettings('key')} onOpenGuide={() => openSettings('guide')} />}

            <FilterPanel
              filters={filters}
              onChange={handleFilterChange}
              isDemo={isDemo}
              loading={loading}
              onSearch={runSearch}
              resultInfo={resultInfo}
            />

            <div className="seg">
              <button
                type="button"
                onClick={() => setTab('videos')}
                className={`seg-item inline-flex items-center gap-1.5 ${tab === 'videos' ? 'seg-item-active' : ''}`}
              >
                <SearchIcon className="h-3.5 w-3.5" />
                영상 {visible.length}
              </button>
              <button
                type="button"
                onClick={() => setTab('channels')}
                className={`seg-item inline-flex items-center gap-1.5 ${tab === 'channels' ? 'seg-item-active' : ''}`}
              >
                <UsersIcon className="h-3.5 w-3.5" />
                채널 {channels.length}
              </button>
            </div>

            {error && <ErrorState message={error} onRetry={() => runSearch()} onOpenSettings={() => openSettings('key')} />}

            {loading ? (
              <LoadingGrid />
            ) : !isDemo && apiResults === null && !error ? (
              <FirstSearchCta onSearch={() => runSearch()} loading={loading} />
            ) : visible.length === 0 ? (
              <EmptyState
                title="조건에 맞는 쇼츠가 없어요"
                description="업로드 기간을 늘리거나 구독자를 '전체'로 바꿔 보세요. 검색어를 바꾸면 결과가 달라져요."
                onReset={() => setFilters({ ...DEFAULT_SCOPE, query: DEFAULT_QUERY[DEFAULT_SCOPE.region] })}
                resetLabel="기본 조건으로"
              />
            ) : tab === 'channels' ? (
              <ChannelList channels={channels} onPreview={setPreview} />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {visible.map((video) => (
                  <ShortCard key={video.id} video={video} onPreview={setPreview} onBenchmark={handleBenchmark} />
                ))}
              </div>
            )}

            {!isDemo && !loading && nextPageToken && apiResults !== null && (
              <div className="flex flex-col items-center gap-1 pt-1">
                <button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="btn-ghost h-10 px-5">
                  {loadingMore ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      찾는 중…
                    </>
                  ) : (
                    '50개 더 찾기'
                  )}
                </button>
                <p className="text-[10.5px] text-zinc-600">할당량 약 100 units 사용</p>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-6 pt-4 sm:px-6">
        <p className="border-t border-white/[0.06] pt-4 text-center text-[10.5px] text-zinc-600">
          혁이 자동화 — 구독자는 적은데 터진 랭킹 쇼츠를 찾고, 그 구성으로 내 쇼츠를 만드는 개인용 도구
        </p>
      </footer>

      <SettingsModal
        open={settingsOpen}
        initialTab={settingsTab}
        apiKey={apiKey}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveKey}
      />

      <PreviewModal video={preview} onClose={() => setPreview(null)} onBenchmark={handleBenchmark} />

      {toast && (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div className="animate-fade-up rounded-full border border-white/15 bg-[#14171f]/95 px-4 py-2 text-[12px] font-semibold text-zinc-100 shadow-xl backdrop-blur">
            {toast}
          </div>
        </div>
      )}
    </div>
  )
}
