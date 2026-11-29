import { useState } from 'react'
import type { ShortVideo } from '../types'
import {
  formatCount,
  formatDuration,
  formatMultiplier,
  formatRelativeDate,
  multiplier,
  multiplierTone,
} from '../lib/format'
import { PlayIcon, ScissorsIcon } from './Icons'

const GRADIENTS = [
  'from-rose-500/35 via-orange-500/20 to-amber-400/10',
  'from-indigo-500/35 via-violet-500/20 to-fuchsia-500/10',
  'from-emerald-500/30 via-teal-500/20 to-cyan-500/10',
  'from-amber-500/30 via-yellow-500/20 to-lime-400/10',
  'from-sky-500/30 via-blue-500/20 to-indigo-500/10',
  'from-fuchsia-500/30 via-pink-500/20 to-rose-500/10',
]

const EMOJI_RULES: Array<[RegExp, string]> = [
  [/랭킹|TOP|top|ranking/i, '🏆'],
  [/예능|웃|ㅋㅋ|개그/, '😂'],
  [/해외|반응|reaction|korean/i, '🌍'],
  [/꿀팁|설정|tips/i, '💡'],
  [/나라|세계|fact/i, '✨'],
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
  warm: 'bg-white/20 text-white',
  cool: 'bg-black/60 text-zinc-200',
}

interface Props {
  video: ShortVideo
  onPreview: (video: ShortVideo) => void
  onBenchmark: (video: ShortVideo) => void
}

/** 꿀통 카드: 구독자 대비 몇 배 터졌는지 하나만 크게 */
export default function ShortCard({ video, onPreview, onBenchmark }: Props) {
  const m = multiplier(video)
  const tone = multiplierTone(m)
  const duration = formatDuration(video.durationSec)

  return (
    <article className="group card flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]">
      <div className="relative aspect-video overflow-hidden">
        <Thumb video={video} className="transition duration-500 group-hover:scale-[1.03]" />

        <span className={`badge absolute left-2 top-2 ${TONE_CLASS[tone]} px-2 py-1 text-[12px]`} title="조회수 ÷ 구독자 수">
          🔥 구독자 대비 {formatMultiplier(m)}
        </span>

        {duration && video.thumbnailUrl && (
          <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-white">
            {duration}
          </span>
        )}

        <button
          type="button"
          onClick={() => onPreview(video)}
          className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
          aria-label="재생 · 원본 찾기"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-bold text-black">
            <PlayIcon className="h-3.5 w-3.5" />
            재생 · 원본 찾기
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="line-clamp-2 min-h-[2.6rem] text-[13.5px] font-bold leading-snug text-zinc-50" title={video.title}>
          {video.title}
        </h3>
        <p className="truncate text-[11.5px] text-zinc-400">
          <span className="font-semibold text-zinc-300">{video.channelName}</span>
          {' · '}구독자 {video.subscriberCount == null ? '비공개' : formatCount(video.subscriberCount)}
        </p>
        <p className="text-[11.5px] text-zinc-500">
          조회수 <span className="font-bold text-zinc-100">{formatCount(video.viewCount)}</span>
          {' · '}
          {formatRelativeDate(video.publishedAt)}
        </p>
        <button
          type="button"
          onClick={() => onBenchmark(video)}
          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 py-2 text-[12px] font-bold text-rose-200 transition hover:border-rose-400/60 hover:bg-rose-500/20"
        >
          <ScissorsIcon className="h-3.5 w-3.5" />
          이 구성으로 만들기 →
        </button>
      </div>
    </article>
  )
}
