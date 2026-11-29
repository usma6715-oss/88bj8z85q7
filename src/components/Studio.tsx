import { useMemo, useState } from 'react'
import type { GenreId, LineRole, StudioConfig, TemplateId } from '../types'
import {
  GENRES,
  LINE_ROLE_LABELS,
  TEMPLATES,
  buildStudioPrompt,
  defaultStudioConfig,
  parseYouTubeId,
  subtitleLinesToSrt,
  uid,
} from '../data/studio'
import { copyText } from '../lib/clipboard'
import { CheckIcon, CopyIcon, ExternalIcon, PlusIcon, ScissorsIcon, TrashIcon } from './Icons'

interface Props {
  config: StudioConfig
  onChange: (patch: Partial<StudioConfig>) => void
  onToast: (message: string) => void
  onGoFinder: () => void
}

const ROLE_STYLE: Record<LineRole, string> = {
  hook: 'border-rose-400/40 bg-rose-500/10 text-rose-200',
  body: 'border-white/10 bg-white/5 text-zinc-300',
  comment: 'border-indigo-400/30 bg-indigo-500/10 text-indigo-200',
  cta: 'border-amber-400/30 bg-amber-500/10 text-amber-200',
}

export default function Studio({ config, onChange, onToast, onGoFinder }: Props) {
  const [promptOpen, setPromptOpen] = useState(true)
  const videoId = parseYouTubeId(config.url)
  const template = TEMPLATES.find((t) => t.id === config.templateId) ?? TEMPLATES[0]
  const genre = GENRES.find((g) => g.id === config.genreId) ?? GENRES[0]
  const prompt = useMemo(() => buildStudioPrompt(config), [config])
  const srt = useMemo(() => subtitleLinesToSrt(config.lines), [config.lines])

  const updateLine = (id: string, patch: Partial<StudioConfig['lines'][number]>) => {
    onChange({ lines: config.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)) })
  }

  const addLine = () => {
    const last = config.lines[config.lines.length - 1]
    onChange({
      lines: [
        ...config.lines,
        { id: uid(), start: last?.end ?? '00:03', end: '00:08', role: 'body', text: '' },
      ],
    })
  }

  const removeLine = (id: string) => {
    onChange({ lines: config.lines.filter((line) => line.id !== id) })
  }

  const handleCopyPrompt = async () => {
    const ok = await copyText(prompt)
    onToast(
      ok
        ? '클로드코드용 프롬프트를 복사했습니다 — PC 터미널의 Claude Code에 붙여넣으세요'
        : '복사에 실패했습니다. 프롬프트 미리보기를 직접 선택해 복사해 주세요',
    )
  }

  const handleCopySrt = async () => {
    const ok = await copyText(srt)
    onToast(ok ? '자막 시트를 SRT 형식으로 복사했습니다' : '복사에 실패했습니다')
  }

  const handleCopyCommand = async () => {
    const cmd = `yt-dlp -f "bv*[height<=1080]+ba/b[height<=1080]" --merge-output-format mp4 -o "backend/media/%(id)s.%(ext)s" "${config.url || '<URL>'}"`
    const ok = await copyText(cmd)
    onToast(ok ? 'yt-dlp 다운로드 명령을 복사했습니다' : '복사에 실패했습니다')
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      {/* ── 왼쪽: 설정 ─────────────────────────── */}
      <div className="space-y-3.5">
        {/* 1. 소스 */}
        <section className="card p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-[11px] font-extrabold text-white">
              1
            </span>
            <h2 className="text-[14px] font-extrabold text-white">소스 영상</h2>
            <button type="button" onClick={onGoFinder} className="ml-auto text-[11px] font-semibold text-zinc-400 hover:text-rose-300">
              꿀통 찾기에서 고르기 →
            </button>
          </div>

          <label className="block">
            <span className="label">유튜브 링크</span>
            <input
              value={config.url}
              onChange={(e) => onChange({ url: e.target.value })}
              placeholder="https://www.youtube.com/shorts/…  또는  https://youtu.be/…"
              className="field text-[12.5px]"
              spellCheck={false}
            />
          </label>
          <p className="mt-1.5 text-[11px]">
            {config.url.trim() === '' ? (
              <span className="text-zinc-500">카드의 “쇼츠로 제작” 버튼을 누르면 링크가 자동으로 채워집니다.</span>
            ) : videoId ? (
              <span className="text-emerald-400">영상 ID 인식됨: {videoId}</span>
            ) : (
              <span className="text-amber-400">유튜브 링크 형식을 확인해 주세요 (shorts / watch / youtu.be).</span>
            )}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="block">
              <span className="label">원본 제목 (선택)</span>
              <input
                value={config.title}
                onChange={(e) => onChange({ title: e.target.value })}
                placeholder="자동 추출"
                className="field text-[12.5px]"
              />
            </label>
            <label className="block">
              <span className="label">채널 (선택)</span>
              <input
                value={config.channel}
                onChange={(e) => onChange({ channel: e.target.value })}
                placeholder="자동 추출"
                className="field text-[12.5px]"
              />
            </label>
          </div>

          <div className="mt-3 rounded-xl border border-white/[0.07] bg-black/25 p-3">
            <label className="flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-zinc-300">
              <input
                type="checkbox"
                checked={config.autoHighlight}
                onChange={(e) => onChange({ autoHighlight: e.target.checked })}
                className="h-3.5 w-3.5 accent-rose-500"
              />
              하이라이트 구간 자동 선택 (AI가 가장 터지는 구간을 고르게)
            </label>
            {!config.autoHighlight && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="label">시작</span>
                  <input
                    value={config.clipStart}
                    onChange={(e) => onChange({ clipStart: e.target.value })}
                    placeholder="00:10"
                    className="field text-[12.5px] tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="label">끝</span>
                  <input
                    value={config.clipEnd}
                    onChange={(e) => onChange({ clipEnd: e.target.value })}
                    placeholder="01:00"
                    className="field text-[12.5px] tabular-nums"
                  />
                </label>
              </div>
            )}
          </div>
        </section>

        {/* 2. 장르 */}
        <section className="card p-4">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-[11px] font-extrabold text-white">
              2
            </span>
            <h2 className="text-[14px] font-extrabold text-white">장르</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {GENRES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onChange({ genreId: g.id as GenreId })}
                className={`chip ${config.genreId === g.id ? 'chip-active' : ''}`}
              >
                <span aria-hidden>{g.emoji}</span>
                {g.label}
              </button>
            ))}
          </div>
        </section>

        {/* 3. 템플릿 */}
        <section className="card p-4">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-[11px] font-extrabold text-white">
              3
            </span>
            <h2 className="text-[14px] font-extrabold text-white">템플릿</h2>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TEMPLATES.map((t) => {
              const active = config.templateId === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChange({ templateId: t.id as TemplateId })}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-rose-400/60 bg-gradient-to-br ' + t.accent
                      : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12.5px] font-extrabold text-white">{t.name}</p>
                    {active && (
                      <span className="grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-white">
                        <CheckIcon className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-rose-200/80">{t.channel}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">{t.tagline}</p>
                </button>
              )
            })}
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-zinc-500">{template.description}</p>
        </section>

        {/* 4. 후킹 + 자막 시트 */}
        <section className="card p-4">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-[11px] font-extrabold text-white">
              4
            </span>
            <h2 className="text-[14px] font-extrabold text-white">첫 3초 후킹 · 자막 시트</h2>
          </div>

          <label className="block">
            <span className="label">첫 3초 후킹 문구</span>
            <div className="flex gap-2">
              <input
                value={config.hook}
                onChange={(e) => onChange({ hook: e.target.value.slice(0, 60) })}
                placeholder={genre.hookSuggestion}
                className="field text-[12.5px]"
              />
              <button
                type="button"
                onClick={() => onChange({ hook: genre.hookSuggestion })}
                className="btn-ghost h-[38px] shrink-0 px-2.5 text-[11.5px]"
                title="장르 추천 문구 넣기"
              >
                추천
              </button>
            </div>
            <p className="mt-1 text-right text-[10.5px] text-zinc-600">{config.hook.length}/60자</p>
          </label>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="label mb-0">자막 시트 (타임코드 · 역할 · 문구)</span>
              <button type="button" onClick={handleCopySrt} className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-zinc-400 hover:text-rose-300">
                <CopyIcon className="h-3 w-3" />
                SRT 복사
              </button>
            </div>
            {config.lines.map((line, i) => (
              <div key={line.id} className="rounded-xl border border-white/[0.07] bg-black/25 p-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="w-4 text-center text-[10px] font-bold text-zinc-600">{i + 1}</span>
                  <input
                    value={line.start}
                    onChange={(e) => updateLine(line.id, { start: e.target.value })}
                    className="w-14 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-1 text-center text-[11px] tabular-nums text-zinc-200 outline-none focus:border-rose-400/60"
                    placeholder="00:00"
                    aria-label="시작 시간"
                  />
                  <span className="text-[10px] text-zinc-600">~</span>
                  <input
                    value={line.end}
                    onChange={(e) => updateLine(line.id, { end: e.target.value })}
                    className="w-14 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-1 text-center text-[11px] tabular-nums text-zinc-200 outline-none focus:border-rose-400/60"
                    placeholder="00:03"
                    aria-label="끝 시간"
                  />
                  <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${ROLE_STYLE[line.role]}`}>
                    {LINE_ROLE_LABELS[line.role]}
                  </span>
                  <select
                    value={line.role}
                    onChange={(e) => updateLine(line.id, { role: e.target.value as LineRole })}
                    className="ml-auto rounded-md border border-white/10 bg-black/40 px-1 py-1 text-[10.5px] text-zinc-300 outline-none"
                    aria-label="역할"
                  >
                    {(Object.keys(LINE_ROLE_LABELS) as LineRole[]).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    className="text-zinc-600 transition hover:text-rose-400"
                    aria-label="자막 줄 삭제"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  value={line.text}
                  onChange={(e) => updateLine(line.id, { text: e.target.value })}
                  placeholder="화면에 표시할 자막"
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[12px] text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-rose-400/60"
                />
              </div>
            ))}
            <button type="button" onClick={addLine} className="btn-ghost h-8 w-full text-[11.5px]">
              <PlusIcon className="h-3.5 w-3.5" />
              자막 줄 추가
            </button>
          </div>
        </section>

        {/* 5. 옵션 */}
        <section className="card p-4">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-[11px] font-extrabold text-white">
              5
            </span>
            <h2 className="text-[14px] font-extrabold text-white">출력 옵션</h2>
          </div>
          <div className="space-y-2">
            <label className="flex cursor-pointer items-center gap-2 text-[12px] text-zinc-300">
              <input
                type="checkbox"
                checked={config.burnSubtitles}
                onChange={(e) => onChange({ burnSubtitles: e.target.checked })}
                className="h-3.5 w-3.5 accent-rose-500"
              />
              자막을 영상에 번인(하드섭) — 쇼츠는 무음 시청이 많아 권장
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-zinc-300">추가 언어 자막</span>
              <select
                value={config.translateTo}
                onChange={(e) => onChange({ translateTo: e.target.value as StudioConfig['translateTo'] })}
                className="select-field py-1.5 text-[12px]"
              >
                <option value="none">없음</option>
                <option value="en">영어 추가</option>
                <option value="ko">한국어 추가</option>
              </select>
            </div>
            <label className="block">
              <span className="label">추가 메모 (프롬프트에 함께 전달)</span>
              <textarea
                value={config.memo}
                onChange={(e) => onChange({ memo: e.target.value })}
                rows={2}
                placeholder="예: 자막 폰트는 Pretendard Bold, 댓글 카드는 카톡 말풍선 느낌으로"
                className="field resize-y text-[12px]"
              />
            </label>
          </div>
        </section>

        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => {
              onChange({ ...defaultStudioConfig() })
              onToast('자동화 설정을 처음 상태로 되돌렸습니다')
            }}
            className="text-[11px] font-semibold text-zinc-500 hover:text-rose-300"
          >
            입력 내용 초기화
          </button>
        </div>
      </div>

      {/* ── 오른쪽: 미리보기 + 프롬프트 ─────────────── */}
      <div className="space-y-3.5 lg:sticky lg:top-[76px] lg:self-start">
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[14px] font-extrabold text-white">9:16 미리보기</h2>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10.5px] font-semibold text-zinc-400">
              {template.channel} 스타일
            </span>
          </div>

          <div className="mx-auto w-full max-w-[248px]">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[22px] border border-white/15 bg-gradient-to-b from-zinc-800 via-zinc-900 to-black shadow-2xl">
              {/* 배경 느낌 */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(244,63,94,0.22),transparent_60%)]" />
              <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-black/60 to-transparent" />
              <div className="absolute left-2 top-2 flex items-center gap-1 text-[9px] font-bold text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                {genre.label}
              </div>

              {/* 템플릿별 오버레이 */}
              <div className="absolute inset-0 flex flex-col p-3">
                {config.templateId === 'two-line' ? (
                  <>
                    <div className="mt-4 space-y-0.5 text-center">
                      <p className="text-[13px] font-extrabold leading-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {(config.hook || '첫 3초 후킹 문구').slice(0, 18)}
                      </p>
                      <p className="text-[13px] font-extrabold leading-tight text-yellow-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {(config.hook || '두 번째 줄 강조').slice(18, 36) || '여기가 포인트'}
                      </p>
                    </div>
                    <div className="mt-auto mb-8 rounded-xl border border-white/15 bg-white/95 p-2 shadow-lg">
                      <div className="flex items-center gap-1">
                        <span className="grid h-4 w-4 place-items-center rounded-full bg-indigo-500 text-[8px] font-bold text-white">
                          ㅋ
                        </span>
                        <span className="text-[8px] font-bold text-zinc-500">best_comment.zip</span>
                      </div>
                      <p className="mt-1 text-[9.5px] font-semibold leading-snug text-zinc-800">
                        {config.lines.find((l) => l.role === 'comment')?.text ?? '이거 몇 번 봤는지 모름 ㅋㅋ'}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mt-5 rounded-md bg-black/50 px-2 py-1 text-center">
                      <p className="text-[9.5px] font-extrabold text-white">조회수 폭발한 장면 TOP 4</p>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {[4, 3, 2, 1].map((n) => (
                        <div key={n} className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-1.5 py-1">
                          <span
                            className={`grid h-4 w-4 shrink-0 place-items-center rounded text-[8.5px] font-extrabold ${
                              n === 1 ? 'bg-rose-500 text-white' : 'bg-white/15 text-white/80'
                            }`}
                          >
                            {n}
                          </span>
                          <span className="truncate text-[8.5px] font-semibold text-white/70">
                            {n === 4 ? config.hook.slice(0, 14) || '장면 4' : `장면 ${n}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* 하단 자막 */}
                <div className="mt-auto pt-2">
                  <p className="text-center text-[10px] font-extrabold leading-snug text-white drop-shadow-[0_2px_4px_rgba(0,0,0,1)]">
                    {(config.lines.find((l) => l.role === 'body')?.text || config.lines.find((l) => l.role === 'hook')?.text || config.hook || '').slice(0, 34)}
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-[10px] text-zinc-600">실제 렌더링 결과는 클로드코드/ffmpeg에서 생성됩니다</p>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-2.5">
            <ScissorsIcon className="h-4 w-4 text-rose-300" />
            <h2 className="text-[13.5px] font-extrabold text-white">클로드코드 실행 프롬프트</h2>
            <button
              type="button"
              onClick={() => setPromptOpen((v) => !v)}
              className="ml-auto text-[10.5px] font-semibold text-zinc-500 hover:text-zinc-300"
            >
              {promptOpen ? '접기' : '펼치기'}
            </button>
          </div>

          {promptOpen && (
            <pre className="scroll-thin max-h-64 overflow-auto whitespace-pre-wrap break-words bg-black/30 px-4 py-3 font-mono text-[10.5px] leading-relaxed text-zinc-400">
              {prompt}
            </pre>
          )}

          <div className="flex flex-col gap-2 p-3 sm:flex-row">
            <button type="button" onClick={handleCopyPrompt} className="btn-primary flex-1">
              <CopyIcon className="h-4 w-4" />
              프롬프트 복사
            </button>
            <button type="button" onClick={handleCopyCommand} className="btn-ghost">
              yt-dlp 명령
            </button>
          </div>
          <p className="px-3 pb-3 text-[10.5px] leading-relaxed text-zinc-500">
            복사한 프롬프트를 PC에서 <code className="rounded bg-white/10 px-1 py-0.5 text-zinc-300">claude</code> 실행 후
            붙여넣으면 yt-dlp → whisper → ffmpeg 순서로 컷편집까지 진행합니다. 준비 방법은{' '}
            <span className="font-semibold text-zinc-400">CLAUDE.md</span> 참고.
          </p>
        </section>

        <div className="card p-3.5">
          <p className="text-[11px] font-bold text-zinc-300">처음이신가요?</p>
          <ol className="mt-1.5 space-y-1 text-[10.5px] leading-relaxed text-zinc-500">
            <li>1. 위에서 링크·장르·템플릿을 고릅니다.</li>
            <li>2. 첫 3초 후킹과 자막 시트를 채웁니다.</li>
            <li>3. “프롬프트 복사” → PC 터미널 Claude Code에 붙여넣습니다.</li>
            <li>
              4. 결과물은 <code className="rounded bg-white/10 px-1 text-zinc-400">backend/output/</code> 에 mp4로
              저장됩니다.
            </li>
          </ol>
          <a
            href="https://github.com/usma6715-oss/Short-viral-finder"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-rose-300 hover:text-rose-200"
          >
            저장소 · CLAUDE.md 보기
            <ExternalIcon className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  )
}
