import type { ShortVideo } from '../types'

interface DemoSeed {
  id: string
  title: string
  channelName: string
  region: 'KR' | 'US'
  viewCount: number
  likeCount: number
  commentCount: number
  subscriberCount: number
  /** 몇 시간 전 업로드로 표시할지 */
  agoHours: number
}

/**
 * 데모 모드용 샘플. 실제 API 없이도 필터/정렬/카드/테이블/CSV를 그대로 써 볼 수 있게
 * 소형 채널의 고조회수 쇼츠(아웃라이어) 패턴을 흉내 낸 가상 데이터입니다.
 * 업로드 시각은 앱을 켠 시점 기준으로 계산해 "최근 24시간" 필터도 동작합니다.
 */
const SEEDS: DemoSeed[] = [
  {
    id: 'demo-kr-01',
    title: '핑계고 레전드 다시보기 | 이 조합은 못 참지 ㅋㅋㅋ',
    channelName: '@예능쟁이',
    region: 'KR',
    viewCount: 1_240_000,
    likeCount: 48_000,
    commentCount: 1_900,
    subscriberCount: 12_400,
    agoHours: 6,
  },
  {
    id: 'demo-kr-02',
    title: '이유 ㅋㅋㅋ 아내가 화난 진짜 이유 (남자만 공감)',
    channelName: '@민수페페',
    region: 'KR',
    viewCount: 980_000,
    likeCount: 31_000,
    commentCount: 2_400,
    subscriberCount: 8_900,
    agoHours: 20,
  },
  {
    id: 'demo-kr-03',
    title: '랭킹 TOP 5 | 한국인이 가장 많이 속는 말 1위',
    channelName: '@랭킹긁',
    region: 'KR',
    viewCount: 2_100_000,
    likeCount: 72_000,
    commentCount: 3_100,
    subscriberCount: 31_000,
    agoHours: 120,
  },
  {
    id: 'demo-kr-04',
    title: '예능 레전드 장면 TOP 3 | 10년째 회자되는 이유',
    channelName: '@랭킹강',
    region: 'KR',
    viewCount: 1_650_000,
    likeCount: 44_000,
    commentCount: 900,
    subscriberCount: 54_000,
    agoHours: 264,
  },
  {
    id: 'demo-kr-05',
    title: '예능 레전드 | 이 장면 하나로 10년 갔습니다',
    channelName: '@예능쟁이',
    region: 'KR',
    viewCount: 520_000,
    likeCount: 19_000,
    commentCount: 700,
    subscriberCount: 12_400,
    agoHours: 432,
  },
  {
    id: 'demo-kr-06',
    title: '실화 썰) 편의점 알바가 3억 번 방법',
    channelName: '@썰툰.zip',
    region: 'KR',
    viewCount: 430_000,
    likeCount: 22_000,
    commentCount: 1_800,
    subscriberCount: 4_700,
    agoHours: 72,
  },
  {
    id: 'demo-kr-07',
    title: '해외 반응 | 한국 예능 보고 문화충격 먹은 미국인들',
    channelName: '@해외반응.zip',
    region: 'KR',
    viewCount: 1_180_000,
    likeCount: 56_000,
    commentCount: 4_200,
    subscriberCount: 22_000,
    agoHours: 192,
  },
  {
    id: 'demo-kr-08',
    title: '꿀팁 | 휴대폰 배터리 2배로 쓰는 설정 3가지',
    channelName: '@꿀팁왕',
    region: 'KR',
    viewCount: 610_000,
    likeCount: 12_000,
    commentCount: 380,
    subscriberCount: 71_000,
    agoHours: 624,
  },
  {
    id: 'demo-kr-09',
    title: '핑계고 보다가 웃음 참기 실패한 사람 ㅋㅋㅋ',
    channelName: '@민수페페',
    region: 'KR',
    viewCount: 1_540_000,
    likeCount: 61_000,
    commentCount: 2_900,
    subscriberCount: 8_900,
    agoHours: 960,
  },
  {
    id: 'demo-kr-10',
    title: '랭킹 TOP | 2026년 가장 많이 본 쇼츠 모음',
    channelName: '@랭킹긁',
    region: 'KR',
    viewCount: 3_050_000,
    likeCount: 98_000,
    commentCount: 5_600,
    subscriberCount: 31_000,
    agoHours: 1_488,
  },
  {
    id: 'demo-kr-11',
    title: '신기한 영상 | 3초 만에 이해되는 세계 지도',
    channelName: '@한조각',
    region: 'KR',
    viewCount: 180_000,
    likeCount: 14_000,
    commentCount: 620,
    subscriberCount: 2_300,
    agoHours: 9,
  },
  {
    id: 'demo-kr-12',
    title: '레전드 댓글 | 이 댓글 보고 새벽 3시에 빵터짐',
    channelName: '@레전드댓글',
    region: 'KR',
    viewCount: 870_000,
    likeCount: 39_000,
    commentCount: 3_700,
    subscriberCount: 15_600,
    agoHours: 360,
  },
  {
    id: 'demo-us-01',
    title: 'Top 5 Ways People Get Scammed (Ranking)',
    channelName: '@RankLab',
    region: 'US',
    viewCount: 1_450_000,
    likeCount: 48_000,
    commentCount: 2_600,
    subscriberCount: 18_000,
    agoHours: 96,
  },
  {
    id: 'demo-us-02',
    title: 'Why This Happens (You Won’t Believe #3)',
    channelName: '@DailyFacts',
    region: 'US',
    viewCount: 920_000,
    likeCount: 41_000,
    commentCount: 1_900,
    subscriberCount: 6_400,
    agoHours: 168,
  },
  {
    id: 'demo-us-03',
    title: 'Americans React to Korean Variety Shows',
    channelName: '@ReactionHub',
    region: 'US',
    viewCount: 780_000,
    likeCount: 35_000,
    commentCount: 2_100,
    subscriberCount: 42_000,
    agoHours: 288,
  },
  {
    id: 'demo-us-04',
    title: '3 Phone Settings That Double Your Battery',
    channelName: '@ShortTips',
    region: 'US',
    viewCount: 540_000,
    likeCount: 9_800,
    commentCount: 210,
    subscriberCount: 96_000,
    agoHours: 720,
  },
]

/** 데모 채널 정보: 영상당 평균 조회수 / 채널 나이(일) / 영상 수 */
const DEMO_CHANNELS: Record<string, { avgViews: number; ageDays: number; videoCount: number }> = {
  '@예능쟁이': { avgViews: 61_000, ageDays: 140, videoCount: 88 },
  '@민수페페': { avgViews: 38_000, ageDays: 75, videoCount: 41 },
  '@랭킹긁': { avgViews: 240_000, ageDays: 410, videoCount: 160 },
  '@랭킹강': { avgViews: 310_000, ageDays: 690, videoCount: 230 },
  '@썰툰.zip': { avgViews: 9_500, ageDays: 32, videoCount: 19 },
  '@해외반응.zip': { avgViews: 120_000, ageDays: 260, videoCount: 120 },
  '@꿀팁왕': { avgViews: 410_000, ageDays: 1_480, videoCount: 520 },
  '@한조각': { avgViews: 4_100, ageDays: 18, videoCount: 9 },
  '@레전드댓글': { avgViews: 52_000, ageDays: 300, videoCount: 140 },
  '@RankLab': { avgViews: 95_000, ageDays: 220, videoCount: 77 },
  '@DailyFacts': { avgViews: 21_000, ageDays: 60, videoCount: 35 },
  '@ReactionHub': { avgViews: 260_000, ageDays: 900, videoCount: 310 },
  '@ShortTips': { avgViews: 480_000, ageDays: 1_900, videoCount: 640 },
}

function demoDuration(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 10_007
  return 14 + (h % 160)
}

export function getDemoVideos(): ShortVideo[] {
  const now = Date.now()
  return SEEDS.map((seed) => ({
    durationSec: demoDuration(seed.id),
    channelAvgViews: DEMO_CHANNELS[seed.channelName]?.avgViews ?? null,
    channelCreatedAt: DEMO_CHANNELS[seed.channelName]
      ? new Date(now - DEMO_CHANNELS[seed.channelName].ageDays * 86_400_000).toISOString()
      : null,
    channelVideoCount: DEMO_CHANNELS[seed.channelName]?.videoCount ?? null,
    id: seed.id,
    title: seed.title,
    channelId: `demo-ch-${seed.channelName.replace(/[^a-zA-Z0-9가-힣]/g, '')}`,
    channelName: seed.channelName,
    thumbnailUrl: null,
    publishedAt: new Date(now - seed.agoHours * 3_600_000).toISOString(),
    viewCount: seed.viewCount,
    likeCount: seed.likeCount,
    commentCount: seed.commentCount,
    subscriberCount: seed.subscriberCount,
    region: seed.region,
    demo: true,
  }))
}

/** 자주 쓰는 떡상 키워드 프리셋 — 클릭 한 번으로 검색 */
export interface KeywordPreset {
  label: string
  query: string
  emoji: string
}

export const KEYWORD_PRESETS: KeywordPreset[] = [
  { label: '랭킹 TOP', query: '랭킹', emoji: '🏆' },
  { label: '예능 레전드', query: '예능 레전드', emoji: '😂' },
  { label: '이유 ㅋㅋ', query: '이유', emoji: '🤔' },
  { label: '해외 반응', query: '해외 반응', emoji: '🌍' },
  { label: '꿀팁', query: '꿀팁', emoji: '💡' },
  { label: '썰', query: '썰', emoji: '📖' },
]

export const US_KEYWORD_PRESETS: KeywordPreset[] = [
  { label: 'Ranking Top', query: 'ranking top', emoji: '🏆' },
  { label: 'Reaction', query: 'reaction', emoji: '😲' },
  { label: 'Why ㅋㅋ', query: 'why', emoji: '🤔' },
  { label: 'Korean', query: 'korean', emoji: '🇰🇷' },
  { label: 'Tips', query: 'tips', emoji: '💡' },
  { label: 'Story', query: 'story', emoji: '📖' },
]
