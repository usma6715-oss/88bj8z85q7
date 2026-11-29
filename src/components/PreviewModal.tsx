import type { ShortVideo } from '../types'
import {
  formatCount,
  formatDuration,
  formatMultiplier,
  formatRelativeDate,
  multiplier,
  outlierScore,
} from '../lib/format'
import Modal from './Modal'
import SourceFinder from './SourceFinder'
import { ExternalIcon, ScissorsIcon } from './Icons'

interface Props {
  video: ShortVideo | null
  onClose: () => void
  onBenchmark: (video: ShortVideo) => void
}

/** 사이트 안에서 바로 재생 + 핵심 숫자 + 원본 찾기 */
export default function PreviewModal({ video, onClose, onBenchmark }: Props) {
  if (!video) return null
  const stats: Array<[string, string]> = [
    ['조회수', formatCount(video.viewCount)],
    ['구독자', video.subscriberCount == null ? '비공개' : formatCount(video.subscriberCount)],
    ['구독자 대비', formatMultiplier(multiplier(video))],
    ['채널 평균 대비', formatMultiplier(outlierScore(video))],
    ['업로드', formatRelativeDate(video.publishedAt)],
    ['길이', formatDuration(video.durationSec) || '-'],
  ]

  return (
    <Modal open onClose={onClose} title={video.title} subtitle={video.channelName} maxWidth="max-w-3xl">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,260px)_1fr]">
        <div className="mx-auto aspect-[9/16] w-full max-w-[260px] overflow-hidden rounded-2xl bg-black">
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

        <div className="flex min-w-0 flex-col gap-3">
          <dl className="grid grid-cols-3 gap-2">
            {stats.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/[0.06] bg-black/25 px-2.5 py-2">
                <dt className="text-[10px] text-zinc-500">{label}</dt>
                <dd className="mt-0.5 text-[13px] font-bold text-zinc-100">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onBenchmark(video)
                onClose()
              }}
              className="btn-primary"
            >
              <ScissorsIcon className="h-4 w-4" />
              이 구성으로 만들기 →
            </button>
            {!video.demo && video.channelId && (
              <a
                href={`https://www.youtube.com/channel/${video.channelId}/shorts`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <ExternalIcon className="h-4 w-4" />
                채널 쇼츠 보기
              </a>
            )}
          </div>

          <SourceFinder title={video.title} videoId={video.demo ? null : video.id} compact />
        </div>
      </div>
    </Modal>
  )
}
