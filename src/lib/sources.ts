/**
 * 원본 찾기: 짜깁기(랭킹) 쇼츠에 쓰인 원본 영상을 플랫폼별 검색으로 찾는다.
 * 사이트는 검색 페이지를 새 탭으로 열어 줄 뿐, 영상을 받거나 저장하지 않는다.
 */

export interface SourcePlatform {
  id: string
  label: string
  /** 키워드 → 검색 URL */
  url: (q: string) => string
  /** 로그인해야 검색 결과가 보이는 곳 (2026-11 확인) */
  needsLogin?: boolean
}

const enc = encodeURIComponent

// 2026-11-29 직접 열어 확인: 유튜브·틱톡·빌리빌리·구글은 바로 결과, 인스타·X·더우인은 로그인 화면으로 이동.
// 틱톡은 /search/video?q= 가 오류를 내고 /search?q= 가 정상.
export const SOURCE_PLATFORMS: SourcePlatform[] = [
  { id: 'youtube', label: '유튜브', url: (q) => `https://www.youtube.com/results?search_query=${enc(q)}` },
  { id: 'tiktok', label: '틱톡', url: (q) => `https://www.tiktok.com/search?q=${enc(q)}` },
  { id: 'instagram', label: '인스타그램', url: (q) => `https://www.instagram.com/explore/search/keyword/?q=${enc(q)}`, needsLogin: true },
  { id: 'x', label: 'X', url: (q) => `https://x.com/search?q=${enc(q)}&f=media`, needsLogin: true },
  { id: 'douyin', label: '더우인', url: (q) => `https://www.douyin.com/search/${enc(q)}?type=video`, needsLogin: true },
  { id: 'bilibili', label: '빌리빌리', url: (q) => `https://search.bilibili.com/video?keyword=${enc(q)}` },
  { id: 'google', label: '구글 동영상', url: (q) => `https://www.google.com/search?tbm=vid&q=${enc(q)}` },
  { id: 'naver', label: '네이버 동영상', url: (q) => `https://search.naver.com/search.naver?where=video&query=${enc(q)}` },
]

/** 썸네일 이미지로 비슷한 장면 찾기 (역이미지 검색) */
export const IMAGE_SEARCH = [
  { id: 'lens', label: '구글 렌즈', url: (img: string) => `https://lens.google.com/uploadbyurl?url=${enc(img)}` },
  { id: 'yandex', label: '얀덱스 이미지', url: (img: string) => `https://yandex.com/images/search?rpt=imageview&url=${enc(img)}` },
] as const

/**
 * 랭킹 쇼츠 제목에서 원본 검색에 방해되는 말(랭킹, TOP 5, #shorts, 이모지, 기호)을 걷어낸다.
 * 예: "랭킹 TOP 5 | 예능에서 역대급으로 웃겼던 장면 #shorts" → "예능에서 역대급으로 웃겼던 장면"
 */
export function cleanTitleForSearch(title: string): string {
  return title
    .replace(/#\S+/g, ' ')
    .replace(/\b(?:top|best)\s*\d+\b/gi, ' ')
    .replace(/\b(?:ranking|ranked|tier list|compilation|shorts?)\b/gi, ' ')
    .replace(/(?:랭킹|순위|모음|쇼츠|TOP)\s*\d*/gi, ' ')
    .replace(/\d+\s*위/g, ' ')
    .replace(/[|｜:：()[\]{}<>「」『』【】"'“”‘’!?！？~·•…_/\\-]+/g, ' ')
    .replace(/[\p{Extended_Pictographic}️]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 유튜브 영상 ID → 고화질 썸네일 URL (역이미지 검색용) */
export function youtubeThumb(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}
