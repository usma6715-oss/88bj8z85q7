import { FlameIcon, KeyIcon, SearchIcon, SparkleIcon } from './Icons'

interface DemoBannerProps {
  onOpenSettings: () => void
  onOpenGuide: () => void
}

export function DemoBanner({ onOpenSettings, onOpenGuide }: DemoBannerProps) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/[0.12] via-orange-500/[0.08] to-transparent px-4 py-3 sm:flex-row sm:items-center">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-400/20 text-amber-300">
          <FlameIcon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-bold text-amber-100">데모 모드 — 지금 보이는 영상은 샘플 데이터입니다</p>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-amber-200/70">
            무료 YouTube Data API v3 키를 등록하면 실제 쇼츠를 실시간으로 불러와 떡상 배수를 계산합니다. 필터·정렬·CSV·즐겨찾기는 지금 그대로 써 볼 수 있어요.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2 sm:ml-auto">
        <button type="button" onClick={onOpenGuide} className="btn-ghost h-8 px-3 text-[12px]">
          키 발급 2분 가이드
        </button>
        <button type="button" onClick={onOpenSettings} className="btn-primary h-8 px-3 text-[12px]">
          <KeyIcon className="h-3.5 w-3.5" />
          API 키 등록
        </button>
      </div>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  onReset: () => void
  resetLabel?: string
}

export function EmptyState({ title, description, onReset, resetLabel = '필터 초기화' }: EmptyStateProps) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-400">
        <SearchIcon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-[14px] font-bold text-zinc-200">{title}</p>
        <p className="mx-auto mt-1 max-w-md text-[12px] leading-relaxed text-zinc-500">{description}</p>
      </div>
      <button type="button" onClick={onReset} className="btn-ghost mt-1 h-8 px-3 text-[12px]">
        {resetLabel}
      </button>
    </div>
  )
}

interface ErrorStateProps {
  message: string
  onRetry: () => void
  onOpenSettings: () => void
}

export function ErrorState({ message, onRetry, onOpenSettings }: ErrorStateProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] px-4 py-4">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-rose-500/20 text-rose-300">!</span>
        <div>
          <p className="text-[13px] font-bold text-rose-100">YouTube 데이터를 불러오지 못했습니다</p>
          <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-rose-200/80">{message}</p>
        </div>
      </div>
      <div className="flex gap-2 pl-9">
        <button type="button" onClick={onRetry} className="btn-ghost h-8 px-3 text-[12px]">
          다시 시도
        </button>
        <button type="button" onClick={onOpenSettings} className="btn-ghost h-8 px-3 text-[12px]">
          <KeyIcon className="h-3.5 w-3.5" />
          API 키 확인
        </button>
      </div>
    </div>
  )
}

export function LoadingGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="aspect-video animate-pulse bg-white/[0.06]" />
          <div className="space-y-2 p-3.5">
            <div className="h-3 w-5/6 animate-pulse rounded bg-white/[0.07]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-white/[0.05]" />
            <div className="h-9 animate-pulse rounded-xl bg-white/[0.05]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function FirstSearchCta({ onSearch, loading }: { onSearch: () => void; loading: boolean }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-rose-500/25 to-orange-500/15 text-rose-300">
        <SparkleIcon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-[14px] font-bold text-zinc-200">API 키가 연결되었습니다 🎉</p>
        <p className="mx-auto mt-1 max-w-md text-[12px] leading-relaxed text-zinc-500">
          키워드를 넣고 검색하면 실제 쇼츠의 조회수·구독자·참여율을 가져와 떡상 배수를 계산합니다.
        </p>
      </div>
      <button type="button" onClick={onSearch} disabled={loading} className="btn-primary mt-1 h-9 px-4">
        <SearchIcon className="h-4 w-4" />
        첫 검색 시작하기
      </button>
    </div>
  )
}
