import type { ChannelSummary, ShortVideo } from '../types'
import { channelAgeDays, formatChannelAge, formatCount, formatMultiplier } from '../lib/format'
import { ExternalIcon } from './Icons'
import { Thumb } from './ShortCard'

interface Props {
  channels: ChannelSummary[]
  onPreview: (video: ShortVideo) => void
}

/** 채널 보기: 검색 결과를 채널 단위로 묶어 "구독자는 적은데 터지는 채널"을 찾는다 (추가 할당량 0) */
export default function ChannelList({ channels, onPreview }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {channels.map((ch) => {
        const age = channelAgeDays(ch)
        const isNew = age != null && age <= 180
        return (
          <article key={ch.channelId} className="card flex flex-col gap-3 p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-zinc-600 to-zinc-700 text-[13px] font-bold text-white">
                {ch.channelName.replace(/^@/, '').slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="truncate text-[14px] font-bold text-zinc-50">{ch.channelName}</h3>
                  {isNew && <span className="badge bg-emerald-500/15 text-[10px] text-emerald-300">신생 채널</span>}
                  {ch.hits.length >= 2 && (
                    <span className="badge bg-rose-500/15 text-[10px] text-rose-300">꿀통 {ch.hits.length}개</span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  구독자 {ch.subscriberCount == null ? '비공개' : formatCount(ch.subscriberCount)} · 영상{' '}
                  {ch.channelVideoCount == null ? '-' : `${ch.channelVideoCount.toLocaleString('ko-KR')}개`} ·{' '}
                  {formatChannelAge(age)}
                </p>
              </div>
              {!ch.channelId.startsWith('demo-') && (
                <a
                  href={`https://www.youtube.com/channel/${ch.channelId}/shorts`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-icon h-8 w-8 shrink-0"
                  title="채널 쇼츠 보기"
                >
                  <ExternalIcon className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.06] bg-black/25 px-2 py-1.5 text-center">
              <div>
                <p className="text-[10px] text-zinc-500">영상당 평균</p>
                <p className="text-[12px] font-bold text-zinc-100">
                  {ch.channelAvgViews == null ? '-' : formatCount(Math.round(ch.channelAvgViews))}
                </p>
              </div>
              <div className="border-x border-white/[0.06]">
                <p className="text-[10px] text-zinc-500">최고 구독자 대비</p>
                <p className="text-[12px] font-bold text-rose-300">{formatMultiplier(ch.bestMultiplier)}</p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500">찾은 영상 조회 합</p>
                <p className="text-[12px] font-bold text-zinc-100">{formatCount(ch.totalViews)}</p>
              </div>
            </div>

            <div className="scroll-thin flex gap-2 overflow-x-auto pb-1">
              {ch.hits.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onPreview(v)}
                  className="group w-28 shrink-0 text-left"
                  title={v.title}
                >
                  <div className="aspect-video overflow-hidden rounded-lg">
                    <Thumb video={v} className="transition group-hover:scale-105" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-zinc-300">{v.title}</p>
                  <p className="text-[10px] font-semibold text-zinc-500">{formatCount(v.viewCount)}회</p>
                </button>
              ))}
            </div>
          </article>
        )
      })}
    </div>
  )
}
