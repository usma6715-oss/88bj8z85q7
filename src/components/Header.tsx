import type { AppView } from '../types'
import { HelpIcon, KeyIcon, ScissorsIcon, SearchIcon } from './Icons'

interface Props {
  view: AppView
  onViewChange: (view: AppView) => void
  hasApiKey: boolean
  onOpenSettings: () => void
  onOpenGuide: () => void
}

export default function Header({ view, onViewChange, hasApiKey, onOpenSettings, onOpenGuide }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-900/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-[17px] shadow-lg shadow-rose-500/30">
            <span aria-hidden>🔥</span>
          </div>
          <div className="leading-tight">
            <h1 className="text-[15px] font-extrabold tracking-tight text-white">쇼츠 떡상 파인더</h1>
            <p className="text-[10.5px] font-medium tracking-wide text-zinc-500">SHORTS OUTLIER FINDER</p>
          </div>
        </div>

        <nav className="seg order-3 w-full sm:order-none sm:w-auto">
          <button
            type="button"
            onClick={() => onViewChange('finder')}
            className={`seg-item inline-flex items-center gap-1.5 ${view === 'finder' ? 'seg-item-active' : ''}`}
          >
            <SearchIcon className="h-3.5 w-3.5" />
            떡상 파인더
          </button>
          <button
            type="button"
            onClick={() => onViewChange('studio')}
            className={`seg-item inline-flex items-center gap-1.5 ${view === 'studio' ? 'seg-item-active' : ''}`}
          >
            <ScissorsIcon className="h-3.5 w-3.5" />
            제작 스튜디오
          </button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold sm:inline-flex ${
              hasApiKey
                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-400/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${hasApiKey ? 'bg-emerald-400' : 'bg-amber-400'} ${
                hasApiKey ? 'animate-pulse' : ''
              }`}
            />
            {hasApiKey ? '실시간 연결' : '데모 모드'}
          </span>

          <button type="button" onClick={onOpenGuide} className="btn-ghost h-9 px-2.5" title="API 키 발급 가이드">
            <HelpIcon className="h-4 w-4" />
            <span className="hidden md:inline">가이드</span>
          </button>
          <button type="button" onClick={onOpenSettings} className="btn-primary h-9">
            <KeyIcon className="h-4 w-4" />
            {hasApiKey ? 'API 키' : 'API 키 등록'}
          </button>
        </div>
      </div>
    </header>
  )
}
