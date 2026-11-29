/** localStorage 안전 래퍼 (사파리 프라이빗 모드 등에서도 앱이 죽지 않도록) */

export function readString(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeString(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* 저장 실패는 조용히 무시 */
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export function readJson<T>(key: string, fallback: T): T {
  const raw = readString(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    writeString(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

export const STORAGE_KEYS = {
  apiKey: 'svf.apiKey.v1',
  memos: 'svf.memos.v1',
  favorites: 'svf.favorites.v1',
  viewMode: 'svf.viewMode.v1',
  filters: 'svf.filters.v1',
  studio: 'svf.studio.v1',
  quota: 'svf.quota.v1',
} as const
