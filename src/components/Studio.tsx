import { useMemo, useState, type ReactNode } from 'react'
import type { StudioConfig } from '../types'
import { COUNT_OPTIONS, buildStudioPrompt, defaultStudioConfig, parseYouTubeId } from '../data/studio'
import { copyText } from '../lib/clipboard'
import { formatCount, formatMultiplier } from '../lib/format'
import { youtubeThumb } from '../lib/sources'
import SourceFinder from './SourceFinder'
import { CopyIcon } from './Icons'

interface Props {
  config: StudioConfig
  onChange: (patch: Partial<StudioConfig>) => void
  onToast: (message: string) => void
  onGoFinder: () => void
}

function Step({ n, title, children, right }: { n: number; title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-[11px] font-extrabold text-white">
          {n}
        </span>
        <h2 className="text-[14px] font-extrabold text-white">{title}</h2>
        {right && <div className="ml-auto">{right}</div>}
      </div>
      {children}
    </section>
  )
}

/** 자동화: ① 참고 영상 → ② 내 랭킹 주제·항목 → ③ 프롬프트 복사해서 Claude Code에 붙여넣기 */
export default function Studio({ config, onChange, onToast, onGoFinder }: Props) {
  const [showPrompt, setShowPrompt] = useState(false)
  const videoId = parseYouTubeId(config.url)
  const prompt = useMemo(() => buildStudioPrompt(config), [config])
  const ratio = config.sourceViews != null && config.sourceSubs ? config.sourceViews / config.sourceSubs : null
  const hasSource = config.url.trim() !== '' || config.title.trim() !== ''

  const setItem = (index: number, value: string) => {
    const next = Array.from({ length: Math.max(config.items.length, config.count) }, (_, i) => config.items[i] ?? '')
    next[index] = value
    onChange({ items: next })
  }

  const handleCopy = async () => {
    const ok = await copyText(prompt)
    onToast(
      ok
        ? '프롬프트를 복사했어요 — PC에서 Claude Code를 열고 붙여넣으세요'
        : '복사에 실패했어요. "프롬프트 보기"를 눌러 직접 복사해 주세요',
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="space-y-3.5">
        {/* ① 참고 영상 */}
        <Step
          n={1}
          title="참고할 영상"
          right={
            <button type="button" onClick={onGoFinder} className="text-[11px] font-semibold text-zinc-400 hover:text-rose-300">
              꿀통 찾기에서 고르기 →
            </button>
          }
        >
          {hasSource && (
            <div className="mb-3 flex gap-3 rounded-xl border border-white/[0.07] bg-black/25 p-2.5">
              {videoId && (
                <img src={youtubeThumb(videoId)} alt="" className="h-16 w-28 shrink-0 rounded-lg object-cover" />
              )}
              <div className="min-w-0">
                <p className="line-clamp-2 text-[12.5px] font-bold leading-snug text-zinc-100">{config.title || '제목 없음'}</p>
                <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                  {config.channel || '-'}
                  {config.sourceViews != null && ` · 조회수 ${formatCount(config.sourceViews)}`}
                  {config.sourceSubs != null && ` · 구독자 ${formatCount(config.sourceSubs)}`}
                  {ratio != null && ` · 구독자 대비 ${formatMultiplier(ratio)}`}
                </p>
              </div>
            </div>
          )}
          <input
            value={config.url}
            onChange={(e) => onChange({ url: e.target.value })}
            placeholder="유튜브 쇼츠 링크 붙여넣기 (또는 꿀통 찾기에서 고르기)"
            className="field text-[12.5px]"
            spellCheck={false}
            aria-label="참고 영상 링크"
          />
          {config.url.trim() !== '' && !videoId && (
            <p className="mt-1.5 text-[11px] text-amber-400">유튜브 링크 형식을 확인해 주세요 (shorts / watch / youtu.be).</p>
          )}
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
            이 영상은 <b className="text-zinc-300">구성만 분석</b>해요 (순위 수, 첫 3초 후킹, 템포, 자막 스타일). 영상 화면은 가져오지 않아요.
          </p>

          {hasSource && (
            <div className="mt-3">
              <SourceFinder title={config.title} videoId={videoId} compact />
            </div>
          )}
        </Step>

        {/* ② 내 랭킹 쇼츠 */}
        <Step n={2} title="내가 만들 랭킹 쇼츠">
          <label className="block">
            <span className="label">주제</span>
            <input
              value={config.topic}
              onChange={(e) => onChange({ topic: e.target.value })}
              placeholder="예: 한국인이 가장 많이 속는 말"
              className="field text-[13px]"
            />
          </label>

          <div className="mt-3 flex items-center gap-2">
            <span className="label mb-0">TOP</span>
            <div className="seg">
              {COUNT_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onChange({ count: n })}
                  className={`seg-item ${config.count === n ? 'seg-item-active' : ''}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            {Array.from({ length: config.count }, (_, i) => (
              <div key={i} className="flex items-center gap-2">
                <span
                  className={`grid h-7 w-9 shrink-0 place-items-center rounded-lg text-[11px] font-extrabold ${
                    i === 0 ? 'bg-rose-500 text-white' : 'bg-white/10 text-zinc-300'
                  }`}
                >
                  {i + 1}위
                </span>
                <input
                  value={config.items[i] ?? ''}
                  onChange={(e) => setItem(i, e.target.value)}
                  placeholder="비워 두면 AI가 조사해서 채워요"
                  className="field py-1.5 text-[12.5px]"
                  aria-label={`${i + 1}위 항목`}
                />
              </div>
            ))}
          </div>

          <label className="mt-3 block">
            <span className="label">추가 요청 (선택)</span>
            <textarea
              value={config.memo}
              onChange={(e) => onChange({ memo: e.target.value })}
              rows={2}
              placeholder="예: 내레이션은 빠르고 밝게, 자막은 노란색 강조"
              className="field resize-y text-[12px]"
            />
          </label>
        </Step>
      </div>

      {/* ③ 자동 제작 */}
      <div className="space-y-3.5 lg:sticky lg:top-[76px] lg:self-start">
        <Step n={3} title="자동 제작">
          <div className="mx-auto mb-4 w-full max-w-[200px]">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[20px] border border-white/15 bg-gradient-to-b from-zinc-800 via-zinc-900 to-black p-3 shadow-2xl">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(244,63,94,0.22),transparent_60%)]" />
              <div className="relative flex h-full flex-col">
                <p className="mt-3 text-center text-[12px] font-extrabold leading-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  {config.topic || '랭킹 주제'}
                </p>
                <p className="mt-0.5 text-center text-[10px] font-extrabold text-yellow-300">TOP {config.count}</p>
                <div className="mt-auto space-y-1">
                  {Array.from({ length: Math.min(config.count, 5) }, (_, k) => {
                    const rank = Math.min(config.count, 5) - k
                    return (
                      <div key={rank} className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-1">
                        <span
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded text-[8px] font-extrabold ${
                            rank === 1 ? 'bg-rose-500 text-white' : 'bg-white/15 text-white/80'
                          }`}
                        >
                          {rank}
                        </span>
                        <span className="truncate text-[8.5px] font-semibold text-white/75">
                          {config.items[rank - 1]?.trim() || `${rank}위 항목`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <button type="button" onClick={handleCopy} className="btn-primary h-11 w-full text-[14px]">
            <CopyIcon className="h-4 w-4" />
            자동 제작 프롬프트 복사
          </button>

          <ol className="mt-3 space-y-1 text-[11px] leading-relaxed text-zinc-400">
            <li>1. PC에서 이 프로젝트 폴더를 열고 <code className="rounded bg-white/10 px-1 text-zinc-300">claude</code> 실행</li>
            <li>2. 복사한 프롬프트를 붙여넣기</li>
            <li>
              3. 대본 → 내레이션 → 화면 → 자막까지 만들어{' '}
              <code className="rounded bg-white/10 px-1 text-zinc-300">backend/output/</code> 에 mp4로 저장
            </li>
          </ol>

          <button
            type="button"
            onClick={() => setShowPrompt((v) => !v)}
            className="mt-3 text-[11px] font-semibold text-zinc-500 hover:text-zinc-300"
          >
            {showPrompt ? '프롬프트 숨기기' : '프롬프트 보기'}
          </button>
          {showPrompt && (
            <pre className="scroll-thin mt-2 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-black/40 px-3 py-2.5 font-mono text-[10.5px] leading-relaxed text-zinc-400">
              {prompt}
            </pre>
          )}
        </Step>

        <button
          type="button"
          onClick={() => {
            onChange({ ...defaultStudioConfig() })
            onToast('자동화 입력을 비웠어요')
          }}
          className="px-1 text-[11px] font-semibold text-zinc-500 hover:text-rose-300"
        >
          처음부터 다시 (입력 비우기)
        </button>
      </div>
    </div>
  )
}
