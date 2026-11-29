import type { StudioConfig } from '../types'
import { formatCount, formatMultiplier } from '../lib/format'

/** 랭킹 개수 선택지 */
export const COUNT_OPTIONS = [3, 5, 7, 10] as const

export function defaultStudioConfig(): StudioConfig {
  return {
    url: '',
    title: '',
    channel: '',
    sourceViews: null,
    sourceSubs: null,
    topic: '',
    count: 5,
    items: [],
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
  const base = (text || 'ranking-shorts')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40)
  return base || 'ranking-shorts'
}

/**
 * Claude Code에 그대로 붙여넣는 "랭킹 쇼츠 자동 제작" 프롬프트.
 * 참고 영상은 구성만 분석하고, 결과물은 내 대본·내레이션·직접 만든 화면으로 새로 만든다.
 */
export function buildStudioPrompt(config: StudioConfig): string {
  const videoId = parseYouTubeId(config.url)
  const topic = config.topic.trim()
  const slug = slugify(topic || config.title)
  const count = config.count
  const filled = config.items.slice(0, count).map((s) => s.trim())
  const hasItems = filled.some((s) => s.length > 0)
  const itemLines = Array.from({ length: count }, (_, i) => {
    const text = filled[i]
    return `  - ${i + 1}위: ${text || '(비어 있음 — 직접 조사해서 채우기)'}`
  }).join('\n')
  const ratio =
    config.sourceViews != null && config.sourceSubs
      ? formatMultiplier(config.sourceViews / config.sourceSubs)
      : '-'
  const hasLink = videoId != null

  const refSection = hasLink
    ? `- 링크: ${config.url.trim()}
- 제목: ${config.title || '-'} / 채널: ${config.channel || '-'}
- 조회수 ${config.sourceViews != null ? formatCount(config.sourceViews) : '-'} · 구독자 ${config.sourceSubs != null ? formatCount(config.sourceSubs) : '-'} · 구독자 대비 ${ratio}
- 분석 방법: 영상 파일은 받지 말고 자막(대본)과 메타데이터만 받습니다.
  \`yt-dlp --skip-download --write-auto-subs --write-subs --sub-langs "ko.*,en.*" --sub-format vtt --write-info-json -o "backend/work/ref/%(id)s.%(ext)s" "${config.url.trim()}"\`
  (자막이 없으면 제목·설명·길이만으로 분석)
- 뽑아낼 것 → \`backend/work/ref/${videoId}_analysis.md\`
  - 항목 수, 순위 공개 순서(예: 5위→1위), 항목당 길이(초)
  - 첫 3초 후킹 문장의 구조(질문형/숫자형/반전형 등)
  - 자막 위치·크기·강조 방식, 마무리 멘트(CTA)`
    : `- 링크 없음${config.title ? ` (참고 제목: ${config.title})` : ''} — 분석 단계는 건너뛰고, 잘 되는 랭킹 쇼츠의 일반 구성으로 진행:
  첫 3초 숫자형 후킹 → 하위 순위부터 1위까지 공개 → 1위에서 가장 길게 → 마지막 1초 CTA`

  const steps = [
    ...(hasLink ? ['참고 영상 자막·메타데이터 받기 → 구성 분석 파일 작성'] : []),
    `대본 작성 → \`backend/work/${slug}/script.md\` (후킹 / 순위별 문장 / 마무리)`,
    '내레이션 생성 → 순위별 길이에 맞춰 화면 타이밍 결정',
    '화면 카드·스톡 컷 준비 → ffmpeg로 합성 + .ass 자막 번인',
    `최종 \`backend/output/${slug}.mp4\` + \`backend/output/${slug}_credits.txt\``,
  ]
    .map((s, i) => `${i + 1}. ${s}`)
    .join('\n')

  return `# 🏆 랭킹 쇼츠 자동 제작 요청 — ${topic || '(주제를 입력하세요)'}

## 0. 원칙 (꼭 지켜 주세요)
- 참고 영상은 **구성·흐름만 분석**합니다. 참고 영상이나 그 안에 쓰인 원본 장면의 화면·음성은 결과물에 넣지 않습니다.
- 결과물은 내 대본 + 내 내레이션 + 직접 만든 화면으로 만드는 **새 영상**입니다.

## 1. 참고(벤치마킹) 영상
${refSection}

## 2. 내가 만들 쇼츠
- 주제: ${topic || '(주제를 입력하세요)'}
- TOP ${count}
${itemLines}
${hasItems ? '- 비어 있는 순위만 주제에 맞게 조사해서 채워 주세요.' : '- 항목 전체를 주제에 맞게 조사해서 정확한 사실 위주로 채워 주세요.'}
${config.memo.trim() ? `- 추가 요청: ${config.memo.trim()}\n` : ''}
## 3. 결과물 사양
- 9:16 세로 1080x1920, 30fps, H.264 + AAC, 길이 30~50초
- 첫 3초: 큰 제목 + 후킹 한 줄 (참고 영상의 후킹 *구조*만 따르고 문장은 새로 작성)
- 항목마다: 큰 순위 배지(#N) + 항목 이름 + 한 줄 설명, 참고 영상과 비슷한 템포
- 화면 소스: 직접 만든 텍스트·도형 카드 / 무료 라이선스 스톡(Pexels·Pixabay 등, 출처를 credits.txt에 기록) / \`backend/assets/\` 에 있는 내 이미지
- 내레이션: 이 PC에 설치된 TTS 중 **한국어를 지원하는 것**을 확인해서 사용 (없으면 설치 방법을 알려 주고 자막만으로 진행)
- 자막: 영상에 번인 (무음으로 봐도 이해되게)

## 4. 작업 순서
${steps}

## 5. 완료 보고
- \`ffprobe\`로 해상도·길이 확인
- 첫/중간/마지막 프레임 캡처 3장 → \`backend/output/${slug}_preview/\`
- 결과 파일 경로, 길이, 사용한 스톡 출처를 표로 정리
`
}
