import { Fragment, useState } from 'react'
import type { ShortVideo, SortKey } from '../types'
import {
  engagementRate,
  formatCount,
  formatDate,
  formatMultiplier,
  formatPercent,
  formatRelativeDate,
  multiplier,
  multiplierTone,
  outlierScore,
  viewsPerHour,
} from '../lib/format'
import { ExternalIcon, NoteIcon, ScissorsIcon, StarIcon } from './Icons'
import { Thumb } from './ShortCard'

const TONE_TEXT: Record<ReturnType<typeof multiplierTone>, string> = {
  fire: 'text-rose-300',
  hot: 'text-amber-300',
  warm: 'text-zinc-100',
  cool: 'text-zinc-300',
}

interface Props {
  videos: ShortVideo[]
  memos: Record<string, string>
  favorites: Record<string, boolean>
  sort: SortKey
  onSort: (sort: SortKey) => void
  onToggleFavorite: (video: ShortVideo) => void
  onMemoChange: (id: string, memo: string) => void
  onMakeShort: (video: ShortVideo) => void
  onPreview: (video: ShortVideo) => void
}

export default function ShortTable({
  videos,
  memos,
  favorites,
  sort,
  onSort,
  onToggleFavorite,
  onMemoChange,
  onMakeShort,
  onPreview,
}: Props) {
  const [openId, setOpenId] = useState<string | null>(null)

  const SortHead = ({ label, keyName, className = '' }: { label: string; keyName: SortKey; className?: string }) => (
    <th className={`px-3 py-2 text-right font-semibold ${className}`}>
      <button
        type="button"
        onClick={() => onSort(keyName)}
        className={`inline-flex items-center gap-0.5 transition hover:text-white ${sort === keyName ? 'text-rose-300' : ''}`}
        aria-label={`${label} 기준으로 정렬`}
      >
        {label}
        {sort === keyName && <span className="text-[9px]">▼</span>}
      </button>
    </th>
  )

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto scroll-thin">
        <table className="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.03] text-[11px] text-zinc-500">
              <th className="w-10 px-3 py-2 text-center font-semibold">#</th>
              <th className="px-3 py-2 font-semibold">영상</th>
              <th className="px-3 py-2 font-semibold">채널</th>
              <SortHead label="구독자" keyName="subs" className="w-20" />
              <SortHead label="조회수" keyName="views" className="w-24" />
              <SortHead label="평균 대비" keyName="outlier" className="w-24" />
              <SortHead label="구독자 대비" keyName="multiplier" className="w-24" />
              <SortHead label="시간당" keyName="vph" className="w-20" />
              <SortHead label="참여율" keyName="engagement" className="w-20" />
              <SortHead label="업로드" keyName="newest" className="w-24" />
              <th className="w-28 px-3 py-2 text-center font-semibold">액션</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((video, index) => {
              const m = multiplier(video)
              const tone = multiplierTone(m)
              const o = outlierScore(video)
              const oTone = multiplierTone(o)
              const vph = viewsPerHour(video)
              const isOpen = openId === video.id
              const memo = memos[video.id] ?? ''
              return (
                <Fragment key={video.id}>
                  <tr
                    className="border-b border-white/[0.04] text-[12.5px] transition hover:bg-white/[0.03]"
                  >
                    <td className="px-3 py-2 text-center text-[11px] font-bold text-zinc-600">{index + 1}</td>
                    <td className="max-w-[340px] px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onPreview(video)}
                          className="h-10 w-16 shrink-0 overflow-hidden rounded-md"
                          title="바로 재생 · 상세"
                        >
                          <Thumb video={video} />
                        </button>
                        <div className="min-w-0">
                          <p className="line-clamp-2 font-semibold leading-snug text-zinc-100" title={video.title}>
                            {video.title}
                          </p>
                          {memo && <p className="mt-0.5 line-clamp-1 text-[10.5px] text-indigo-300/80">📝 {memo}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[140px] px-3 py-2">
                      <p className="truncate font-medium text-zinc-300">{video.channelName}</p>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-zinc-400">
                      {video.subscriberCount == null ? '비공개' : formatCount(video.subscriberCount)}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums text-zinc-100">
                      {formatCount(video.viewCount)}
                    </td>
                    <td className={`px-3 py-2 text-right font-extrabold tabular-nums ${TONE_TEXT[oTone]}`}>
                      {oTone === 'fire' ? '🔥 ' : ''}
                      {formatMultiplier(o)}
                    </td>
                    <td className={`px-3 py-2 text-right font-bold tabular-nums ${TONE_TEXT[tone]}`}>
                      {formatMultiplier(m)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-zinc-300">
                      {vph == null ? '-' : formatCount(Math.round(vph))}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-emerald-300/90">
                      {formatPercent(engagementRate(video))}
                    </td>
                    <td className="px-3 py-2 text-right text-[11.5px] text-zinc-500" title={formatDate(video.publishedAt)}>
                      {formatRelativeDate(video.publishedAt)}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-center gap-1">
                        <a
                          href={`https://www.youtube.com/shorts/${video.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-icon h-7 w-7"
                          title="유튜브에서 보기"
                        >
                          <ExternalIcon className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onMakeShort(video)}
                          className="btn-icon h-7 w-7"
                          title="쇼츠로 제작"
                        >
                          <ScissorsIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(video)}
                          className={`btn-icon h-7 w-7 ${favorites[video.id] ? 'border-amber-400/40 bg-amber-400/15 text-amber-300' : ''}`}
                          title="즐겨찾기"
                        >
                          <StarIcon className="h-3.5 w-3.5" filled={!!favorites[video.id]} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpenId(isOpen ? null : video.id)}
                          className={`btn-icon h-7 w-7 ${memo ? 'border-indigo-400/40 bg-indigo-400/15 text-indigo-300' : ''}`}
                          title="메모"
                        >
                          <NoteIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-white/[0.04] bg-black/20">
                      <td />
                      <td colSpan={10} className="px-3 py-3">
                        <textarea
                          value={memo}
                          onChange={(e) => onMemoChange(video.id, e.target.value)}
                          rows={3}
                          className="field text-[12px] leading-relaxed"
                          placeholder="벤치마킹 포인트: 첫 3초 훅, 자막 스타일, 댓글 카드, 컷 길이…"
                          autoFocus
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
