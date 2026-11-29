import type { ShortVideo } from '../types'
import {
  channelAgeDays,
  engagementRate,
  formatChannelAge,
  formatCount,
  formatDuration,
  formatMultiplier,
  formatPercent,
  multiplier,
  outlierScore,
  viewsPerHour,
} from '../lib/format'
import Modal from './Modal'
import { ExternalIcon, ScissorsIcon } from './Icons'

interface Props {
  video: ShortVideo | null
  onClose: () => void
  onMakeShort: (video: ShortVideo) => void
}

/** 사이트를 떠나지 않고 쇼츠를 바로 재생 + 핵심 지표 한눈에 */
export default function PreviewModal({ video, onClose, onMakeShort }: Props) {
  if (!video) return null
  const stats: Array<[string, string]> = [
    ['조회수', formatCount(video.viewCount)],
    ['채널 평균 대비', formatMultiplier(outlierScore(video))],
    ['구독자 대비', formatMultiplier(multiplier(video))],
    ['시간당 조회수', `${formatCount(Math.round(viewsPerHour(video) ?? 0))}회`],
    ['참여율', formatPercent(engagementRate(video))],
    ['길이', formatDuration(video.durationSec) || '-'],
    ['구독자', video.subscriberCount == null ? '비공개' : formatCount(video.subscriberCount)],
    ['채널 나이', formatChannelAge(channelAgeDays(video))],
  ]

  return (
    <Modal open onClose={onClose} title={video.title} subtitle={video.channelName} maxWidth="max-w-3xl">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,300px)_1fr]">
        <div className="mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-2xl bg-black">
          {video.demo ? (
            <div className="grid h-full place-items-center p-6 text-center text-[12px] leading-relaxed text-zinc-500">
              데모 샘플이라 재생할 영상이 없어요.
              <br />
              API 키를 등록하면 실제 쇼츠가 여기서 바로 재생됩니다.
            </div>
          ) : (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>

        <div className="flex flex-col gap-3">
          <dl className="grid grid-cols-2 gap-2">
            {stats.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2">
                <dt className="text-[10.5px] text-zinc-500">{label}</dt>
                <dd className="mt-0.5 text-[14px] font-bold text-zinc-100">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onMakeShort(video)
                onClose()
              }}
              className="btn-primary"
            >
              <ScissorsIcon className="h-4 w-4" />
              쇼츠로 제작
            </button>
            {!video.demo && (
              <>
                <a
                  href={`https://www.youtube.com/shorts/${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                >
                  <ExternalIcon className="h-4 w-4" />
                  유튜브에서 보기
                </a>
                {video.channelId && (
                  <a
                    href={`https://www.youtube.com/channel/${video.channelId}/shorts`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost"
                  >
                    채널 쇼츠 전체
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  )
}
