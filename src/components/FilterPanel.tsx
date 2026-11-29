import type { Filters } from '../types'
import { KEYWORD_PRESETS, US_KEYWORD_PRESETS } from '../data/demo'
import { PERIOD_LABELS, REGION_LABELS, SORT_LABELS } from '../lib/format'
import { SearchIcon } from './Icons'

interface Props {
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
  isDemo: boolean
  loading: boolean
  onSearch: (query?: string) => void
  onReset: () => void
  resultInfo: string | null
}

const SUBS_OPTIONS = [
  { value: 0, label: '구독자 전체' },
  { value: 10_000, label: '구독자 1만 이하' },
  { value: 30_000, label: '구독자 3만 이하' },
  { value: 100_000, label: '구독자 10만 이하' },
]

const VIEWS_OPTIONS = [
  { value: 0, label: '조회수 전체' },
  { value: 100_000, label: '조회수 10만+' },
  { value: 500_000, label: '조회수 50만+' },
  { value: 1_000_000, label: '조회수 100만+' },
]

const MULT_OPTIONS = [
  { value: 0, label: '떡상 배수 전체' },
  { value: 5, label: '구독자 대비 5배+' },
  { value: 10, label: '구독자 대비 10배+' },
  { value: 50, label: '구독자 대비 50배+' },
]

const CHANNEL_AGE_OPTIONS = [
  { value: 0, label: '채널 나이 전체' },
  { value: 30, label: '개설 1개월 이내' },
  { value: 90, label: '개설 3개월 이내' },
  { value: 180, label: '개설 6개월 이내' },
  { value: 365, label: '개설 1년 이내' },
]

export default function FilterPanel({
  filters,
  onChange,
  isDemo,
  loading,
  onSearch,
  onReset,
  resultInfo,
}: Props) {
  const presets = filters.region === 'KR' ? KEYWORD_PRESETS : US_KEYWORD_PRESETS
  const activeCount = [
    filters.query.trim() !== '',
    filters.region !== 'KR',
    filters.period !== 'all',
    filters.maxSubs !== 0,
    filters.minViews !== 0,
    filters.minMultiplier !== 0,
    filters.maxChannelAgeDays !== 0,
    filters.sort !== 'outlier',
  ].filter(Boolean).length

  return (
    <section className="card space-y-4 p-4">
      {/* 검색 */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isDemo) onSearch()
            }}
            className="field pl-9 pr-3"
            placeholder={
              isDemo
                ? '샘플 안에서 제목·채널 검색 (예: 랭킹, 예능, 이유, 썰)'
                : '유튜브 검색 키워드 (예: 랭킹, 핑계고, 썰) — Enter로 검색'
            }
            aria-label="키워드 검색"
          />
        </div>
        {isDemo ? (
          <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[12.5px] font-semibold text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            입력 즉시 필터링
          </span>
        ) : (
          <button type="button" onClick={() => onSearch()} disabled={loading} className="btn-primary px-5">
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                검색 중…
              </>
            ) : (
              <>
                <SearchIcon className="h-4 w-4" />
                유튜브 검색
              </>
            )}
          </button>
        )}
      </div>

      {/* 키워드 프리셋 */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] font-semibold text-zinc-500">빠른 키워드</span>
        {presets.map((preset) => {
          const active = filters.query.trim() === preset.query
          return (
            <button
              key={`${preset.label}-${preset.query}`}
              type="button"
              onClick={() => {
                onChange({ query: preset.query })
                if (!isDemo) onSearch(preset.query)
              }}
              className={`chip ${active ? 'chip-active' : ''}`}
            >
              <span aria-hidden>{preset.emoji}</span>
              {preset.label}
            </button>
          )
        })}
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* 기간 / 지역 */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div>
            <span className="label">업로드 기간</span>
            <div className="seg flex-wrap">
              {(Object.keys(PERIOD_LABELS) as Array<keyof typeof PERIOD_LABELS>).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChange({ period: p })}
                  className={`seg-item ${filters.period === p ? 'seg-item-active' : ''}`}
                >
                  {PERIOD_LABELS[p]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <span className="label">언어 · 지역</span>
          <div className="seg">
            {(Object.keys(REGION_LABELS) as Array<keyof typeof REGION_LABELS>).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onChange({ region: r })}
                className={`seg-item ${filters.region === r ? 'seg-item-active' : ''}`}
              >
                {REGION_LABELS[r]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 세부 필터 */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        <label className="block">
          <span className="label">구독자 규모</span>
          <select
            className="select-field w-full"
            value={filters.maxSubs}
            onChange={(e) => onChange({ maxSubs: Number(e.target.value) })}
          >
            {SUBS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="label">최소 조회수</span>
          <select
            className="select-field w-full"
            value={filters.minViews}
            onChange={(e) => onChange({ minViews: Number(e.target.value) })}
          >
            {VIEWS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="label">최소 떡상 배수</span>
          <select
            className="select-field w-full"
            value={filters.minMultiplier}
            onChange={(e) => onChange({ minMultiplier: Number(e.target.value) })}
          >
            {MULT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="label">채널 나이</span>
          <select
            className="select-field w-full"
            value={filters.maxChannelAgeDays}
            onChange={(e) => onChange({ maxChannelAgeDays: Number(e.target.value) })}
          >
            {CHANNEL_AGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="label">정렬</span>
          <select
            className="select-field w-full"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as Filters['sort'] })}
          >
            {(Object.keys(SORT_LABELS) as Array<keyof typeof SORT_LABELS>).map((s) => (
              <option key={s} value={s}>
                {SORT_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <p className="text-[11px] text-zinc-500">
          {resultInfo ?? (isDemo ? '데모 샘플 16개에서 즉시 필터링됩니다.' : '키워드를 입력하고 검색하세요.')}
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={onReset} className="shrink-0 text-[11px] font-semibold text-rose-300 hover:text-rose-200">
            필터 초기화 ({activeCount})
          </button>
        )}
      </div>
    </section>
  )
}
