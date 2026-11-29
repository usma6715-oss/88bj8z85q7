import { useMemo } from 'react'
import type { ShortVideo } from '../types'
import {
  engagementRate,
  formatCount,
  formatMultiplier,
  formatPercent,
  multiplier,
  outlierScore,
  viewsPerHour,
} from '../lib/format'

interface Props {
  videos: ShortVideo[]
  isDemo: boolean
}

export default function StatsBar({ videos, isDemo }: Props) {
  const stats = useMemo(() => {
    const multipliers = videos.map((v) => multiplier(v)).filter((m): m is number => m != null)
    const engagements = videos.map((v) => engagementRate(v)).filter((r): r is number => r != null)
    const outliers = videos.map((v) => outlierScore(v)).filter((o): o is number => o != null)
    const vphs = videos.map((v) => viewsPerHour(v)).filter((x): x is number => x != null)
    return {
      count: videos.length,
      best: multipliers.length ? Math.max(...multipliers) : null,
      bestOutlier: outliers.length ? Math.max(...outliers) : null,
      bestVph: vphs.length ? Math.max(...vphs) : null,
      avgEngagement: engagements.length
        ? engagements.reduce((a, b) => a + b, 0) / engagements.length
        : null,
      overMillion: videos.filter((v) => v.viewCount >= 1_000_000).length,
      totalViews: videos.reduce((a, v) => a + v.viewCount, 0),
    }
  }, [videos])

  const items = [
    {
      label: '표시 중인 쇼츠',
      value: `${stats.count.toLocaleString('ko-KR')}개`,
      sub: `총 조회수 ${formatCount(stats.totalViews)}`,
      tone: 'text-white',
    },
    {
      label: '최고 채널 평균 대비',
      value: stats.bestOutlier == null ? '-' : formatMultiplier(stats.bestOutlier),
      sub: `구독자 대비 최고 ${stats.best == null ? '-' : formatMultiplier(stats.best)}`,
      tone: 'text-rose-300',
    },
    {
      label: '최고 시간당 조회수',
      value: stats.bestVph == null ? '-' : formatCount(Math.round(stats.bestVph)),
      sub: '지금 가장 빠르게 크는 영상',
      tone: 'text-amber-300',
    },
    {
      label: '평균 참여율',
      value: formatPercent(stats.avgEngagement),
      sub: `100만+ 조회 ${stats.overMillion}개 · ${isDemo ? '샘플 기준' : '현재 결과 기준'}`,
      tone: 'text-indigo-300',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="card px-3.5 py-3">
          <p className="text-[11px] font-semibold text-zinc-500">{item.label}</p>
          <p className={`mt-1 text-[20px] font-extrabold leading-none tracking-tight ${item.tone}`}>{item.value}</p>
          <p className="mt-1.5 truncate text-[10.5px] text-zinc-600">{item.sub}</p>
        </div>
      ))}
    </div>
  )
}
