import type { FavoriteEntry, ShortVideo } from '../types'
import {
  channelAgeDays,
  engagementRate,
  formatDate,
  formatDuration,
  formatMultiplier,
  formatPercent,
  multiplier,
  outlierScore,
  viewsPerHour,
} from './format'

function escapeCell(value: string | number): string {
  const s = String(value ?? '')
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export interface CsvOptions {
  memos: Record<string, string>
  favorites: Record<string, FavoriteEntry>
}

/** 현재 화면에 보이는 목록을 CSV 문자열로 */
export function buildCsv(videos: ShortVideo[], opts: CsvOptions): string {
  const header = [
    '순위',
    '제목',
    '채널',
    '구독자',
    '조회수',
    '좋아요',
    '댓글',
    '채널평균대비',
    '구독자대비',
    '시간당조회수',
    '참여율',
    '길이',
    '채널나이(일)',
    '업로드일',
    '즐겨찾기',
    '영상링크',
    '벤치마킹메모',
  ]

  const rows = videos.map((v, i) => {
    const m = multiplier(v)
    const o = outlierScore(v)
    const vph = viewsPerHour(v)
    return [
      i + 1,
      v.title,
      v.channelName,
      v.subscriberCount ?? '',
      v.viewCount,
      v.likeCount,
      v.commentCount,
      o == null ? '' : formatMultiplier(o),
      m == null ? '' : formatMultiplier(m),
      vph == null ? '' : Math.round(vph),
      formatPercent(engagementRate(v)),
      formatDuration(v.durationSec),
      channelAgeDays(v) ?? '',
      formatDate(v.publishedAt),
      opts.favorites[v.id] ? 'Y' : '',
      `https://www.youtube.com/shorts/${v.id}`,
      opts.memos[v.id] ?? '',
    ]
  })

  return [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n')
}

export function downloadCsv(filename: string, csv: string): void {
  // 엑셀에서 한글이 깨지지 않도록 UTF-8 BOM 추가
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function csvFilename(): string {
  const d = new Date()
  const p = (n: number) => `${n}`.padStart(2, '0')
  return `shorts-viral-finder_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.csv`
}
