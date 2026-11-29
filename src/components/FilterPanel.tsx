import type { Filters, Period, Region } from '../types'
import { KEYWORD_PRESETS, US_KEYWORD_PRESETS } from '../data/demo'
import { SearchIcon } from './Icons'

interface Props {
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
  isDemo: boolean
  loading: boolean
  onSearch: (query?: string) => void
  resultInfo: string | null
}

const PERIODS: Array<[Period, string]> = [
  ['7d', '7일'],
  ['30d', '30일'],
  ['90d', '90일'],
  ['all', '전체'],
]

const SUBS: Array<[number, string]> = [
  [10_000, '1만 이하'],
  [100_000, '10만 이하'],
  [0, '전체'],
]

const REGIONS: Array<[Region, string]> = [
  ['KR', '한국'],
  ['US', '해외'],
]

/** 꿀통 찾기 검색창: 검색어 + 기간 + 구독자 + 지역, 이게 전부 */
export default function FilterPanel({ filters, onChange, isDemo, loading, onSearch, resultInfo }: Props) {
  const presets = filters.region === 'KR' ? KEYWORD_PRESETS : US_KEYWORD_PRESETS

  return (
    <section className="card space-y-3 p-4">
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
            placeholder="랭킹 쇼츠 키워드 (예: 랭킹, TOP 5, 순위)"
            aria-label="검색어"
          />
        </div>
        {!isDemo && (
          <button type="button" onClick={() => onSearch()} disabled={loading} className="btn-primary px-5">
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                찾는 중…
              </>
            ) : (
              <>
                <SearchIcon className="h-4 w-4" />
                꿀통 찾기
              </>
            )}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.query}
            type="button"
            onClick={() => {
              onChange({ query: preset.query })
              if (!isDemo) onSearch(preset.query)
            }}
            className={`chip ${filters.query.trim() === preset.query ? 'chip-active' : ''}`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-x-4 gap-y-2.5">
        <div>
          <span className="label">업로드</span>
          <div className="seg">
            {PERIODS.map(([p, label]) => (
              <button
                key={p}
                type="button"
                onClick={() => onChange({ period: p })}
                className={`seg-item ${filters.period === p ? 'seg-item-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">구독자</span>
          <div className="seg">
            {SUBS.map(([v, label]) => (
              <button
                key={v}
                type="button"
                onClick={() => onChange({ maxSubs: v })}
                className={`seg-item ${filters.maxSubs === v ? 'seg-item-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">지역</span>
          <div className="seg">
            {REGIONS.map(([r, label]) => (
              <button
                key={r}
                type="button"
                onClick={() => onChange({ region: r })}
                className={`seg-item ${filters.region === r ? 'seg-item-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-[11px] text-zinc-500">
        {resultInfo ?? (isDemo ? '샘플 데이터에서 바로 걸러 보여 줍니다.' : '키워드를 넣고 꿀통 찾기를 누르세요.')}
      </p>
    </section>
  )
}
