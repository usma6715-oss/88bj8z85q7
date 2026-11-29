import { STORAGE_KEYS, readJson, writeJson } from './storage'

/** 무료 기본 할당량 (units/일) */
export const DAILY_QUOTA = 10_000

interface QuotaRecord {
  /** 태평양 시간 기준 날짜(YYYY-MM-DD). YouTube 할당량은 태평양 자정에 초기화됨 */
  day: string
  units: number
}

function pacificDay(): string {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' })
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}

/** 이 브라우저에서 오늘 쓴 할당량 (다른 기기·앱 사용분은 포함되지 않는 추정치) */
export function readQuotaUsed(): number {
  const rec = readJson<QuotaRecord | null>(STORAGE_KEYS.quota, null)
  return rec && rec.day === pacificDay() ? rec.units : 0
}

export function addQuotaUsed(units: number): number {
  const next = readQuotaUsed() + units
  writeJson(STORAGE_KEYS.quota, { day: pacificDay(), units: next } satisfies QuotaRecord)
  return next
}
