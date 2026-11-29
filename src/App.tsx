import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import FilterPanel from './components/FilterPanel'
import StatsBar from './components/StatsBar'
import ShortCard from './components/ShortCard'
import ShortTable from './components/ShortTable'
import Studio from './components/Studio'
import SettingsModal from './components/SettingsModal'
import { DemoBanner, EmptyState, ErrorState, FirstSearchCta, LoadingGrid } from './components/States'
import { DownloadIcon, GridIcon, ListIcon, ScissorsIcon, SearchIcon, StarIcon } from './components/Icons'
import { getDemoVideos } from './data/demo'
import { defaultStudioConfig } from './data/studio'
import { buildCsv, csvFilename, downloadCsv } from './lib/csv'
import {
  engagementRate,
  formatCount,
  formatMultiplier,
  multiplier,
  publishedAfterDate,
} from './lib/format'
import { STORAGE_KEYS, readJson, readString, removeKey, writeJson, writeString } from './lib/storage'
import { YouTubeApiError, searchShorts } from './lib/youtube'
import type {
  AppView,
  FavoriteEntry,
  Filters,
  ShortVideo,
  SortKey,
  StudioConfig,
  Tab,
  ViewMode,
} from './types'

const DEMO_VIDEOS = getDemoVideos()

const DEFAULT_FILTERS: Filters = {
  query: '',
  region: 'KR',
  period: 'all',
  maxSubs: 0,
  minViews: 0,
  minMultiplier: 0,
  sort: 'multiplier',
}

function sortVideos(list: ShortVideo[], sort: SortKey): ShortVideo[] {
  const copy = [...list]
  switch (sort) {
    case 'views':
      return copy.sort((a, b) => b.viewCount - a.viewCount)
    case 'subs':
      return copy.sort((a, b) => (a.subscriberCount ?? Number.MAX_SAFE_INTEGER) - (b.subscriberCount ?? Number.MAX_SAFE_INTEGER))
    case 'newest':
      return copy.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    case 'engagement':
      return copy.sort((a, b) => (engagementRate(b) ?? 0) - (engagementRate(a) ?? 0))
    case 'multiplier':
    default:
      return copy.sort((a, b) => (multiplier(b) ?? -1) - (multiplier(a) ?? -1))
  }
}

export default function App() {
  /* ── 저장된 설정 ───────────────────────────── */
  const [apiKey, setApiKey] = useState<string>(() => readString(STORAGE_KEYS.apiKey) ?? '')
  const [filters, setFilters] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    ...readJson<Partial<Filters>>(STORAGE_KEYS.filters, {}),
    query: '',
  }))
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const stored = readString(STORAGE_KEYS.viewMode)
    return stored === 'table' ? 'table' : 'card'
  })
  const [memos, setMemos] = useState<Record<string, string>>(() =>
    readJson<Record<string, string>>(STORAGE_KEYS.memos, {}),
  )
  const [favorites, setFavorites] = useState<Record<string, FavoriteEntry>>(() =>
    readJson<Record<string, FavoriteEntry>>(STORAGE_KEYS.favorites, {}),
  )
  const [studio, setStudio] = useState<StudioConfig>(() => ({
    ...defaultStudioConfig(),
    ...readJson<Partial<StudioConfig>>(STORAGE_KEYS.studio, {}),
  }))

  /* ── 화면 상태 ─────────────────────────────── */
  const [view, setView] = useState<AppView>('finder')
  const [tab, setTab] = useState<Tab>('all')
  const [apiResults, setApiResults] = useState<ShortVideo[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastSearchAt, setLastSearchAt] = useState<Date | null>(null)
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

  /* ── 저장 ─────────────────────────────────── */
  useEffect(() => {
    writeJson(STORAGE_KEYS.memos, memos)
  }, [memos])

  useEffect(() => {
    writeJson(STORAGE_KEYS.favorites, favorites)
  }, [favorites])

  useEffect(() => {
    writeJson(STORAGE_KEYS.studio, studio)
  }, [studio])

  useEffect(() => {
    writeString(STORAGE_KEYS.viewMode, viewMode)
  }, [viewMode])

  useEffect(() => {
    const { query: _query, ...persisted } = filters
    writeJson(STORAGE_KEYS.filters, persisted)
  }, [filters])

  /* ── 검색 ─────────────────────────────────── */
  const searchToken = useRef(0)
  const filtersRef = useRef(filters)
  filtersRef.current = filters

  const runSearch = useCallback(
    async (queryOverride?: string) => {
      const key = apiKey.trim()
      if (!key) return
      const token = ++searchToken.current
      const current = filtersRef.current
      setLoading(true)
      setError(null)
      try {
        const result = await searchShorts({
          apiKey: key,
          query: queryOverride ?? current.query,
          region: current.region,
          period: current.period,
        })
        if (token !== searchToken.current) return
        setApiResults(result.videos)
        setLastSearchAt(new Date())
      } catch (e) {
        if (token !== searchToken.current) return
        setApiResults([])
        setError(
          e instanceof YouTubeApiError
            ? e.message
            : '검색 중 알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
        )
      } finally {
        if (token === searchToken.current) setLoading(false)
      }
    },
    [apiKey],
  )

  // 키가 처음 연결되면 한 번 자동 검색 (StrictMode 중복 호출 방지 가드 포함)
  const didAutoSearch = useRef(false)
  useEffect(() => {
    if (didAutoSearch.current) return
    if (apiKey.trim()) {
      didAutoSearch.current = true
      void runSearch()
    }
  }, [apiKey, runSearch])

  // 지역/기간을 바꾸면 실시간 모드에서는 다시 검색 (검색 할당량 100 units 사용)
  const lastScope = useRef(`${filters.region}|${filters.period}`)
  useEffect(() => {
    const scope = `${filters.region}|${filters.period}`
    if (lastScope.current === scope) return
    lastScope.current = scope
    if (apiKey.trim() && apiResults !== null) void runSearch()
  }, [filters.region, filters.period, apiKey, apiResults, runSearch])

  /* ── 데이터 ───────────────────────────────── */
  const source: ShortVideo[] = isDemo ? DEMO_VIDEOS : apiResults ?? []

  const favoriteList = useMemo(
    () =>
      Object.values(favorites)
        .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime())
        .map((entry) => entry.video),
    [favorites],
  )

  const visible = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const after = publishedAfterDate(filters.period)
    const base = tab === 'favorites' ? favoriteList : source

    const list = base.filter((video) => {
      if (tab === 'all' && video.region !== filters.region) return false
      if (q && !`${video.title} ${video.channelName}`.toLowerCase().includes(q)) return false
      if (filters.maxSubs > 0 && (video.subscriberCount == null || video.subscriberCount > filters.maxSubs)) {
        return false
      }
      if (filters.minViews > 0 && video.viewCount < filters.minViews) return false
      if (filters.minMultiplier > 0) {
        const m = multiplier(video)
        if (m == null || m < filters.minMultiplier) return false
      }
      if (after && new Date(video.publishedAt) < after) return false
      return true
    })

    return sortVideos(list, filters.sort)
  }, [filters, favoriteList, source, tab])

  const favFlags = useMemo(
    () => Object.fromEntries(Object.keys(favorites).map((id) => [id, true])) as Record<string, boolean>,
    [favorites],
  )

  /* ── 핸들러 ───────────────────────────────── */
  const handleFilterChange = (patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  const resetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS })
    setTab('all')
  }

  const toggleFavorite = (video: ShortVideo) => {
    setFavorites((prev) => {
      if (prev[video.id]) {
        const next = { ...prev }
        delete next[video.id]
        showToast('즐겨찾기에서 뺐습니다')
        return next
      }
      showToast('즐겨찾기에 저장했습니다 ⭐')
      return { ...prev, [video.id]: { savedAt: new Date().toISOString(), video } }
    })
  }

  const handleMemoChange = (id: string, memo: string) => {
    setMemos((prev) => {
      const next = { ...prev }
      if (memo.trim() === '') delete next[id]
      else next[id] = memo
      return next
    })
  }

  const handleSaveKey = (key: string) => {
    const trimmed = key.trim()
    if (!trimmed) {
      setApiKey('')
      removeKey(STORAGE_KEYS.apiKey)
      setApiResults(null)
      setError(null)
      setTab('all')
      setFilters((prev) => ({ ...prev, region: 'KR' }))
      showToast('데모 모드로 전환했습니다')
      return
    }
    setApiKey(trimmed)
    writeString(STORAGE_KEYS.apiKey, trimmed)
    didAutoSearch.current = false
    showToast('API 키를 저장했습니다 — 실제 쇼츠를 불러옵니다')
  }

  const handleExport = () => {
    if (visible.length === 0) {
      showToast('내보낼 영상이 없습니다. 필터를 조정해 보세요')
      return
    }
    downloadCsv(csvFilename(), buildCsv(visible, { memos, favorites }))
    showToast(`${visible.length}개를 CSV로 내려받았습니다 (엑셀에서 바로 열림)`)
  }

  const handleMakeShort = (video: ShortVideo) => {
    setStudio((prev) => ({
      ...prev,
      url: `https://www.youtube.com/shorts/${video.id}`,
      title: video.title,
      channel: video.channelName,
      hook: prev.hook.trim() === '' ? video.title.slice(0, 40) : prev.hook,
    }))
    setView('studio')
    showToast('제작 스튜디오로 이동했습니다 — 링크와 제목이 채워졌어요')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resultInfo = isDemo
    ? `샘플 ${DEMO_VIDEOS.length}개 중 조건에 맞는 ${visible.length}개`
    : apiResults === null
      ? null
      : `실시간 결과 ${apiResults.length}개 중 ${visible.length}개 표시 · ${
          lastSearchAt
            ? lastSearchAt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
            : ''
        } 갱신`

  /* ── 렌더 ─────────────────────────────────── */
  return (
    <div className="min-h-screen pb-16">
      <Header
        view={view}
        onViewChange={setView}
        hasApiKey={!isDemo}
        onOpenSettings={() => {
          setSettingsTab('key')
          setSettingsOpen(true)
        }}
        onOpenGuide={() => {
          setSettingsTab('guide')
          setSettingsOpen(true)
        }}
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
            {isDemo && (
              <DemoBanner
                onOpenSettings={() => {
                  setSettingsTab('key')
                  setSettingsOpen(true)
                }}
                onOpenGuide={() => {
                  setSettingsTab('guide')
                  setSettingsOpen(true)
                }}
              />
            )}

            <StatsBar videos={visible} isDemo={isDemo} />

            <FilterPanel
              filters={filters}
              onChange={handleFilterChange}
              isDemo={isDemo}
              loading={loading}
              onSearch={runSearch}
              onReset={resetFilters}
              resultInfo={resultInfo}
            />

            {/* 목록 툴바 */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="seg">
                <button
                  type="button"
                  onClick={() => setTab('all')}
                  className={`seg-item inline-flex items-center gap-1.5 ${tab === 'all' ? 'seg-item-active' : ''}`}
                >
                  <SearchIcon className="h-3.5 w-3.5" />
                  전체 {isDemo ? DEMO_VIDEOS.filter((v) => v.region === filters.region).length : apiResults?.length ?? 0}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('favorites')}
                  className={`seg-item inline-flex items-center gap-1.5 ${tab === 'favorites' ? 'seg-item-active' : ''}`}
                >
                  <StarIcon className="h-3.5 w-3.5" filled={tab === 'favorites'} />
                  즐겨찾기 {favoriteList.length}
                </button>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <div className="seg">
                  <button
                    type="button"
                    onClick={() => setViewMode('card')}
                    className={`seg-item inline-flex items-center gap-1.5 ${viewMode === 'card' ? 'seg-item-active' : ''}`}
                    title="카드 뷰"
                  >
                    <GridIcon className="h-3.5 w-3.5" />
                    카드
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`seg-item inline-flex items-center gap-1.5 ${viewMode === 'table' ? 'seg-item-active' : ''}`}
                    title="테이블 뷰"
                  >
                    <ListIcon className="h-3.5 w-3.5" />
                    리스트
                  </button>
                </div>
                <button type="button" onClick={handleExport} className="btn-ghost h-9">
                  <DownloadIcon className="h-4 w-4" />
                  CSV 내보내기
                </button>
              </div>
            </div>

            {error && <ErrorState message={error} onRetry={() => runSearch()} onOpenSettings={() => setSettingsOpen(true)} />}

            {loading ? (
              <LoadingGrid />
            ) : !isDemo && apiResults === null && !error ? (
              <FirstSearchCta onSearch={() => runSearch()} loading={loading} />
            ) : visible.length === 0 ? (
              <EmptyState
                title={tab === 'favorites' ? '즐겨찾기가 비어 있습니다' : '조건에 맞는 쇼츠가 없습니다'}
                description={
                  tab === 'favorites'
                    ? '카드나 리스트의 ⭐ 버튼을 누르면 여기에 저장됩니다. 저장한 영상은 브라우저에 남아 있어요.'
                    : isDemo
                      ? '샘플 데이터 안에서 조건이 너무 좁았어요. 기간을 “전체 기간”으로 두고 구독자·조회수 필터를 풀어 보세요.'
                      : '기간을 “전체 기간”으로 바꾸거나, 최소 떡상 배수를 낮춰 보세요. 검색 키워드를 바꾸면 결과가 달라집니다.'
                }
                onReset={resetFilters}
                resetLabel={tab === 'favorites' ? '전체 목록 보기' : '필터 초기화'}
              />
            ) : viewMode === 'card' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {visible.map((video) => (
                  <ShortCard
                    key={video.id}
                    video={video}
                    memo={memos[video.id] ?? ''}
                    isFavorite={!!favorites[video.id]}
                    onToggleFavorite={toggleFavorite}
                    onMemoChange={handleMemoChange}
                    onMakeShort={handleMakeShort}
                  />
                ))}
              </div>
            ) : (
              <ShortTable
                videos={visible}
                memos={memos}
                favorites={favFlags}
                sort={filters.sort}
                onSort={(sort) => handleFilterChange({ sort })}
                onToggleFavorite={toggleFavorite}
                onMemoChange={handleMemoChange}
                onMakeShort={handleMakeShort}
              />
            )}

            {visible.length > 0 && (
              <p className="pt-1 text-center text-[10.5px] leading-relaxed text-zinc-600">
                떡상 배수 = 조회수 ÷ 구독자 수 · 참여율 = (좋아요 + 댓글) ÷ 조회수 ·{' '}
                {isDemo ? '현재는 데모 샘플 데이터입니다' : '데이터 출처: YouTube Data API v3'} ·{' '}
                {formatCount(visible.reduce((a, v) => a + v.viewCount, 0))}회 조회 · 최고{' '}
                {formatMultiplier(
                  Math.max(...visible.map((v) => multiplier(v) ?? 0)),
                )}
              </p>
            )}
          </>
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-6 pt-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/[0.06] pt-4 text-[10.5px] text-zinc-600 sm:flex-row">
          <p>
            🔥 쇼츠 떡상 파인더 — 소형 채널의 아웃라이어를 찾아 벤치마킹하는 개인용 대시보드
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setView('studio')
                window.scrollTo({ top: 0 })
              }}
              className="inline-flex items-center gap-1 hover:text-rose-300"
            >
              <ScissorsIcon className="h-3 w-3" />
              제작 스튜디오
            </button>
            <a
              href="https://github.com/usma6715-oss/Short-viral-finder"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-300"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <SettingsModal
        open={settingsOpen}
        initialTab={settingsTab}
        apiKey={apiKey}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveKey}
      />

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
