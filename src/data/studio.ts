import type { GenreId, LineRole, StudioConfig, SubtitleLine, TemplateId } from '../types'

export interface Template {
  id: TemplateId
  name: string
  channel: string
  tagline: string
  description: string
  points: string[]
  accent: string
}

export const TEMPLATES: Template[] = [
  {
    id: 'two-line',
    name: '2줄 제목 + 댓글 카드형',
    channel: '@예능쟁이',
    tagline: '화면 위 2줄 큰 제목, 아래엔 실제 댓글 카드',
    description:
      '첫 프레임에 2줄 제목을 크게 깔고, 중반부터 하단에 실제 댓글 캡처 카드를 슬라이드로 넘깁니다. 예능·썰·공감형에 가장 잘 붙는 포맷입니다.',
    points: [
      '0.0초: 2줄 제목(1줄차 흰색, 2줄차 노란 형광) + 살짝 줌인',
      '댓글 카드는 2.5초 간격으로 1개씩, 위에서 슬라이드 인',
      '원본 대사가 없는 구간은 1.15배속 유지',
    ],
    accent: 'from-rose-500/20 to-orange-400/10',
  },
  {
    id: 'rank4',
    name: 'TOP 4 랭킹형',
    channel: '@랭킹강 · @랭킹긁',
    tagline: '4개 장면 순차 컷 + 좌상단 순번 배지',
    description:
      '장면을 4개로 나눠 #4 → #1 순으로 배치하고, 좌상단에 큰 순번 배지와 하단 자막을 고정합니다. 랭킹·비교·정보형에 적합합니다.',
    points: [
      '각 구간 첫 0.3초에 순번 배지 팝 애니메이션',
      '상단 고정 라벨: "조회수 폭발한 장면 TOP 4"',
      '마지막 #1 구간은 1.3배 길게, 리플레이 1회',
    ],
    accent: 'from-amber-400/20 to-yellow-300/10',
  },
]

export interface Genre {
  id: GenreId
  label: string
  emoji: string
  /** 장르에 맞는 기본 후킹 문구 제안 */
  hookSuggestion: string
  /** 자막 시트 기본 예시 */
  sampleLines: Array<{ start: string; end: string; role: LineRole; text: string }>
}

export const GENRES: Genre[] = [
  {
    id: 'variety',
    label: '예능 · 웃긴 장면',
    emoji: '😂',
    hookSuggestion: '이 장면, 3초만 보세요 ㅋㅋㅋ',
    sampleLines: [
      { start: '00:00', end: '00:03', role: 'hook', text: '이 장면, 3초만 보세요 ㅋㅋㅋ' },
      { start: '00:03', end: '00:08', role: 'body', text: '근데 이게 진짜 웃긴 이유가…' },
      { start: '00:08', end: '00:14', role: 'comment', text: '댓글: "이거 몇 번 봤는지 모름 ㅋㅋ"' },
      { start: '00:38', end: '00:45', role: 'cta', text: '저장해두고 다시 보세요 🔥' },
    ],
  },
  {
    id: 'ranking',
    label: '랭킹 · TOP N',
    emoji: '🏆',
    hookSuggestion: '한국인이 가장 많이 속는 말 TOP 4',
    sampleLines: [
      { start: '00:00', end: '00:03', role: 'hook', text: '한국인이 가장 많이 속는 말 TOP 4' },
      { start: '00:03', end: '00:09', role: 'body', text: '4위. "조금만 더 하면 돼"' },
      { start: '00:09', end: '00:15', role: 'body', text: '3위. "이건 원래 다 그래"' },
      { start: '00:40', end: '00:46', role: 'cta', text: '1위는 댓글에 👀' },
    ],
  },
  {
    id: 'story',
    label: '썰 · 실화',
    emoji: '📖',
    hookSuggestion: '편의점 알바가 3억 번 실제 방법',
    sampleLines: [
      { start: '00:00', end: '00:03', role: 'hook', text: '편의점 알바가 3억 번 실제 방법' },
      { start: '00:03', end: '00:10', role: 'body', text: '2019년, 그는 야간 알바를 시작했다' },
      { start: '00:10', end: '00:18', role: 'body', text: '그런데 손님이 하루 3명뿐이었다' },
      { start: '00:44', end: '00:50', role: 'cta', text: '결말은 댓글에 이어서' },
    ],
  },
  {
    id: 'tips',
    label: '꿀팁 · 정보',
    emoji: '💡',
    hookSuggestion: '휴대폰 배터리 2배로 쓰는 설정 3가지',
    sampleLines: [
      { start: '00:00', end: '00:03', role: 'hook', text: '휴대폰 배터리 2배로 쓰는 설정 3가지' },
      { start: '00:03', end: '00:09', role: 'body', text: '1. 설정 > 배터리 > 절전 모드 자동화' },
      { start: '00:09', end: '00:16', role: 'body', text: '2. 백그라운드 앱 새로고침 끄기' },
      { start: '00:42', end: '00:48', role: 'cta', text: '3번은 진짜 모르는 사람 많음 👇' },
    ],
  },
  {
    id: 'reaction',
    label: '해외 반응',
    emoji: '🌍',
    hookSuggestion: '미국인이 한국 예능 보고 문화충격 먹은 이유',
    sampleLines: [
      { start: '00:00', end: '00:03', role: 'hook', text: '미국인이 한국 예능 보고 문화충격 먹은 이유' },
      { start: '00:03', end: '00:10', role: 'comment', text: '"Wait, they really do this?"' },
      { start: '00:10', end: '00:18', role: 'body', text: '한국 예능엔 "이런" 규칙이 있다' },
      { start: '00:45', end: '00:52', role: 'cta', text: '해외 반응 더 보려면 팔로우 🇰🇷' },
    ],
  },
]

export const LINE_ROLE_LABELS: Record<LineRole, string> = {
  hook: '후킹(0~3초)',
  body: '본문',
  comment: '댓글 카드',
  cta: '마무리 CTA',
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function defaultStudioConfig(): StudioConfig {
  const genre = GENRES[0]
  return {
    url: '',
    title: '',
    channel: '',
    templateId: 'two-line',
    genreId: genre.id,
    hook: genre.hookSuggestion,
    clipStart: '00:10',
    clipEnd: '01:00',
    autoHighlight: true,
    burnSubtitles: true,
    translateTo: 'none',
    lines: genre.sampleLines.map((line) => ({ ...line, id: uid() })),
    memo: '',
  }
}

/** 유튜브 URL에서 영상 ID 추출 (watch / youtu.be / shorts / embed) */
export function parseYouTubeId(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw
  const patterns = [
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?[^#]*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ]
  for (const p of patterns) {
    const m = p.exec(raw)
    if (m) return m[1]
  }
  return null
}

function slugify(text: string): string {
  const base = (text || 'shorts')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40)
  return base || 'shorts'
}

/**
 * 클로드코드(Claude Code)에 그대로 붙여넣는 실행 프롬프트.
 * 로컬 yt-dlp + whisper + ffmpeg로 컷편집까지 이어지는 흐름을 전제로 작성.
 */
export function buildStudioPrompt(config: StudioConfig): string {
  const template = TEMPLATES.find((t) => t.id === config.templateId) ?? TEMPLATES[0]
  const genre = GENRES.find((g) => g.id === config.genreId) ?? GENRES[0]
  const videoId = parseYouTubeId(config.url)
  const slug = slugify(config.hook || config.title)
  const clip = config.autoHighlight
    ? 'AI가 하이라이트 구간을 자동 선택 (원본 길이의 상위 15~20%, 가장 웃기거나 정보 밀도가 높은 구간)'
    : `${config.clipStart} ~ ${config.clipEnd}`
  const translate =
    config.translateTo === 'none'
      ? '없음 (한국어 자막만)'
      : config.translateTo === 'en'
        ? '영어 자막을 추가로 생성해 하단 2번째 줄에 작게 표시'
        : '한국어 자막을 추가로 생성해 하단 2번째 줄에 작게 표시'

  const lineRows = config.lines
    .filter((l) => l.text.trim().length > 0)
    .map((l, i) => `| ${i + 1} | ${l.start} ~ ${l.end} | ${LINE_ROLE_LABELS[l.role]} | ${l.text.replace(/\|/g, '/')} |`)
    .join('\n')

  return `# 🎬 쇼츠 제작 요청서 — ${genre.label} / ${template.name}

## 1. 소스
- 원본 링크: ${config.url || '(링크를 입력하세요)'}
- 영상 ID: ${videoId ?? '(자동 추출)'}
- 원본 제목: ${config.title || '(링크에서 자동 추출)'}
- 채널: ${config.channel || '(자동 추출)'}
- 사용할 컷 구간: ${clip}

## 2. 결과물 사양
- 9:16 세로 1080x1920, 30fps, H.264(CRF 20) + AAC 128k
- 길이: 45~55초 (후킹 3초 포함)
- 템플릿: ${template.name} (${template.channel} 스타일)
- 자막: ${config.burnSubtitles ? '영상에 번인(하드섭)' : '별도 .srt 파일로만 저장'}
- 추가 언어 자막: ${translate}

## 3. 첫 3초 후킹 (가장 중요)
> ${config.hook || '(후킹 문구를 입력하세요)'}

- 0.0~3.0초 화면 중앙 상단, 아주 굵은 고딕, 흰색 + 검은 외곽선 4px + 살짝 노란 형광 강조
- 0.15초에 살짝 튀어 오르는 팝 애니메이션, 마지막 0.5초는 고정
- 무음으로 봐도 이해되도록 자막만으로 메시지가 완결되어야 함

## 4. 자막 시트 (이 타임라인을 그대로 따라 주세요)
| # | 구간 | 역할 | 자막 |
|---|---|---|---|
${lineRows || '| 1 | 00:00 ~ 00:03 | 후킹(0~3초) | (자막을 입력하세요) |'}

## 5. 템플릿 연출 가이드
${template.points.map((p) => `- ${p}`).join('\n')}

## 6. 작업 순서 (로컬: yt-dlp + whisper + ffmpeg)
1. 소스 내려받기
   \`yt-dlp -f "bv*[height<=1080]+ba/b[height<=1080]" --merge-output-format mp4 -o "backend/media/%(id)s.%(ext)s" "${config.url || '<URL>'}"\`
2. 오디오 추출 (컷 구간만)
   \`ffmpeg -ss ${config.clipStart} -to ${config.clipEnd} -i backend/media/${videoId ?? '<ID>'}.mp4 -vn -ac 1 -ar 16000 -c:a pcm_s16le backend/work/audio.wav\`
3. 받아쓰기 + 타임코드
   \`whisper backend/work/audio.wav --model medium --language ko --output_format srt --output_dir backend/work\`
4. 세로 크롭 (얼굴/자막이 잘리지 않게 오프셋 조정)
   \`ffmpeg -i backend/media/${videoId ?? '<ID>'}.mp4 -vf "crop=ih*9/16:ih,scale=1080:1920,setsar=1" -c:v libx264 -crf 20 -c:a aac backend/output/${slug}_vertical.mp4\`
5. 자막 시트를 .ass로 변환해 번인, 제목 2줄/댓글 카드/순번 배지 애니메이션 추가
6. \`backend/output/${slug}.mp4\` 로 최종 인코딩 + \`backend/output/${slug}.srt\` 저장

## 7. 완료 조건
- \`ffprobe\`로 해상도 1080x1920 / 길이 45~55초 확인
- 첫 프레임·중간·마지막 프레임 캡처 3장을 \`backend/output/${slug}_preview/\`에 저장
- 결과 파일 경로, 길이, 해상도, 사용한 컷 구간을 표로 보고

## 8. 주의
- 원본의 타 채널 워터마크·로고는 크롭하거나 가려 주세요
- 저작권 있는 BGM을 임의로 넣지 말고 원본 오디오만 사용
- 이 결과물은 벤치마킹·학습용이며, 원본 크리에이터의 저작권을 존중합니다
${config.memo.trim() ? `\n## 9. 추가 메모\n${config.memo.trim()}\n` : ''}`
}

export function subtitleLinesToSrt(lines: SubtitleLine[]): string {
  const toSrtTime = (t: string): string => {
    const [m = '0', s = '0'] = t.split(':')
    return `00:${m.padStart(2, '0')}:${s.padStart(2, '0')},000`
  }
  return lines
    .filter((l) => l.text.trim())
    .map((l, i) => `${i + 1}\n${toSrtTime(l.start)} --> ${toSrtTime(l.end)}\n${l.text}\n`)
    .join('\n')
}
