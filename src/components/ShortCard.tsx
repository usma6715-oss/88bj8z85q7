import { useState } from 'react'
import type { ShortVideo } from '../types'
import {
  channelAgeDays,
  engagementRate,
  formatCount,
  formatDuration,
  formatMultiplier,
  formatPercent,
  formatRelativeDate,
  multiplier,
  multiplierTone,
  outlierScore,
  viewsPerHour,
} from '../lib/format'
import { NoteIcon, PlayIcon, ScissorsIcon, StarIcon } from './Icons'

const GRADIENTS = [
  'from-rose-500/35 via-orange-500/20 to-amber-400/10',
  'from-indigo-500/35 via-violet-500/20 to-fuchsia-500/10',
  'from-emerald-500/30 via-teal-500/20 to-cyan-500/10',
  'from-amber-500/30 via-yellow-500/20 to-lime-400/10',
  'from-sky-500/30 via-blue-500/20 to-indigo-500/10',
  'from-fuchsia-500/30 via-pink-500/20 to-rose-500/10',
]

const EMOJI_RULES: Array<[RegExp, string]> = [
  [/랭킹|TOP|top/i, '🏆'],
  [/예능|웃|ㅋㅋ|개그/, '😂'],
  [/이유|왜|why/i, '🤔'],
  [/해외|반응|reaction|korean/i, '🌍'],
  [/꿀팁|설정|tips|how to/i, '💡'],
  [/썰|실화|story/i, '📖'],
  [/신기|지도|fact/i, '✨'],
  [/레전드|legend/i, '👑'],
]

function hashIndex(text: string, mod: number): number {
  let h = 0
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 100_000
  return h % mod
}

function emojiFor(title: string): string {
  for (const [re, emoji] of EMOJI_RULES) if (re.test(title)) return emoji
  return '🎬'
}

export function Thumb({ video, className = '' }: { video: ShortVideo; className?: string }) {
  const [failed, setFailed] = useState(false)
  const gradient = GRADIENTS[hashIndex(video.channelName + video.title, GRADIENTS.length)]

  if (video.thumbnailUrl && !failed) {
    return (
      <img
        src={video.thumbnailUrl}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${gradient} ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.14),transparent_55%)]" />
      <div className="absolute -right-4 -top-6 text-[68px] leading-none opacity-25 blur-[1px]">{emojiFor(video.title)}</div>
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-black/35 text-white/90 backdrop-blur-sm">
          <PlayIcon className="h-4 w-4 translate-x-[1px]" />
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-1.5 pt-6">
        <span className="truncate text-[11px] font-semibold text-white/85">{video.channelName}</span>
        <span className="rounded bg-black/50 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide text-white/70">DEMO</span>
      </div>
    </div>
  )
}

const TONE_CLASS: Record<ReturnType<typeof multiplierTone>, string> = {
  fire: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg shadow-rose-500/30',
  hot: 'bg-amber-400/95 text-amber-950',
  warm: 'bg-white/18 text-white',
  cool: 'bg-white/10 text-zinc-200',
}

interface Props {
  video: ShortVideo
  memo: string
  isFavorite: boolean
  onToggleFavorite: (video: ShortVideo) => void
  onMemoChange: (id: string, memo: string) => void
  onMakeShort: (video: ShortVideo) => void
  onPreview: (video: ShortVideo) => void
}

export default function ShortCard({
  video,
  memo,
  isFavorite,
  onToggleFavorite,
  onMemoChange,
  onMakeShort,
  onPreview,
}: Props) {
  const [memoOpen, setMemoOpen] = useState(false)
  const m = multiplier(video)
  const o = outlierScore(video)
  // 대표 배지는 채널 평균 대비(더 정확) → 없으면 구독자 대비
  const headline = o ?? m
  const tone = multiplierTone(headline)
  const engagement = engagementRate(video)
  const vph = viewsPerHour(video)
  const age = channelAgeDays(video)
  const duration = formatDuration(video.durationSec)

  return (
    <article className="group card flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05] hover:shadow-xl hover:shadow-black/40">
      <div className="relative aspect-video overflow-hidden">
        <Thumb video={video} className="transition duration-500 group-hover:scale-[1.03]" />

        <div className="absolute left-2 top-2 flex items-center gap-1">
          <span
            className={`badge ${TONE_CLASS[tone]} px-2 py-1 text-[11.5px]`}
            title={o != null ? '채널 영상당 평균 조회수 대비 배수' : '구독자 대비 조회수 배수'}
          >
            <span aria-hidden>🔥</span>
            {formatMultiplier(headline)}
            <span className="text-[9.5px] font-semibold opacity-80">{o != null ? '평균 대비' : '구독자 대비'}</span>
          </span>
          {headline != null && headline >= 10 && (
            <span className="badge bg-black/60 text-[10px] text-amber-200">아웃라이어</span>
          )}
        </div>

        <span className="badge absolute right-2 top-2 bg-black/65 text-[10.5px] text-emerald-200" title="참여율 = (좋아요+댓글) ÷ 조회수">
          참여율 {formatPercent(engagement)}
        </span>

        {duration && (
          <span className={`absolute right-2 ${video.thumbnailUrl ? 'bottom-2' : 'bottom-8'}`}>
            <span className=" rounded bg-black/75 px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-white">
            {duration}
            </span>
          </span>
        )}

        <button
          type="button"
          onClick={() => onPreview(video)}
          className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
          aria-label="바로 재생"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-bold text-black">
            <PlayIcon className="h-3.5 w-3.5" />
            바로 재생 · 상세
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <h3 className="line-clamp-2 min-h-[2.6rem] text-[13.5px] font-bold leading-snug text-zinc-50" title={video.title}>
          {video.title}
        </h3>

        <div className="flex items-center gap-1.5">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gradient-to-br from-zinc-600 to-zinc-700 text-[9px] font-bold text-white">
            {video.channelName.replace(/^@/, '').slice(0, 1)}
          </span>
          <span className="truncate text-[11.5px] font-semibold text-zinc-300">{video.channelName}</span>
          <span className="shrink-0 text-[11px] text-zinc-500">
            구독자 {video.subscriberCount == null ? '비공개' : formatCount(video.subscriberCount)}
          </span>
          {age != null && age <= 180 && (
            <span className="badge shrink-0 bg-emerald-500/15 text-[9.5px] text-emerald-300" title={`채널 개설 ${age}일차`}>
              신생
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.06] bg-black/25 px-2 py-1.5">
          <div className="text-center">
            <p className="text-[10px] text-zinc-500">조회수</p>
            <p className="text-[12px] font-bold text-zinc-100">{formatCount(video.viewCount)}</p>
          </div>
          <div className="border-x border-white/[0.06] text-center" title="업로드 후 시간당 평균 조회수">
            <p className="text-[10px] text-zinc-500">시간당</p>
            <p className="text-[12px] font-bold text-zinc-100">{vph == null ? '-' : formatCount(Math.round(vph))}</p>
          </div>
          <div className="text-center" title="조회수 ÷ 구독자 수">
            <p className="text-[10px] text-zinc-500">구독자 대비</p>
            <p className="text-[12px] font-bold text-zinc-100">{formatMultiplier(m)}</p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-1.5">
          <span className="text-[10.5px] text-zinc-500">{formatRelativeDate(video.publishedAt)}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onMakeShort(video)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-400/25 bg-rose-500/10 px-2 py-1 text-[11px] font-bold text-rose-200 transition hover:border-rose-400/50 hover:bg-rose-500/20"
              title="이 영상으로 쇼츠 제작하기"
            >
              <ScissorsIcon className="h-3 w-3" />
              쇼츠로 제작
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(video)}
              className={`btn-icon h-7 w-7 ${isFavorite ? 'border-amber-400/40 bg-amber-400/15 text-amber-300' : ''}`}
              title={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 저장'}
              aria-pressed={isFavorite}
            >
              <StarIcon className="h-3.5 w-3.5" filled={isFavorite} />
            </button>
            <button
              type="button"
              onClick={() => setMemoOpen((v) => !v)}
              className={`btn-icon h-7 w-7 ${memo || memoOpen ? 'border-indigo-400/40 bg-indigo-400/15 text-indigo-300' : ''}`}
              title="벤치마킹 메모"
              aria-expanded={memoOpen}
            >
              <NoteIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {memoOpen && (
          <div className="animate-fade-up">
            <textarea
              value={memo}
              onChange={(e) => onMemoChange(video.id, e.target.value)}
              rows={3}
              className="field resize-y text-[12px] leading-relaxed"
              placeholder="벤치마킹 포인트: 첫 3초 훅, 자막 스타일, 댓글 카드, 컷 길이…"
            />
            <p className="mt-1 text-right text-[10px] text-zinc-600">입력 즉시 이 브라우저에 저장됩니다</p>
          </div>
        )}
      </div>
    </article>
  )
}
