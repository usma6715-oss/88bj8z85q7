# CLAUDE.md — 쇼츠 떡상 파인더 (Shorts Viral Finder)

이 문서는 **클로드코드(Claude Code)** 가 이 저장소에서 작업할 때 읽는 프로젝트 컨텍스트입니다.
사용자(최재혁 / `@usma6715-oss`)가 PC에서 `claude` 를 실행해 이 프로젝트를 이어서 개발합니다.

- 라이브: <https://usma6715-oss.github.io/Short-viral-finder/>
- 저장소: <https://github.com/usma6715-oss/Short-viral-finder>

---

## 1. 한 줄 요약

YouTube Data API v3로 **소형 채널의 고조회수 쇼츠(아웃라이어)** 를 찾아 떡상 배수·참여율로 정렬해 보여주고,
찾은 영상을 **쇼츠 제작 워크플로우(템플릿·후킹·자막 시트 → 클로드코드 프롬프트)** 로 넘기는 개인용 웹 앱.

## 2. 실행

```bash
npm install
npm run dev      # http://localhost:5173/  (base: './' 라서 루트에서 열립니다)
npm run build    # tsc --noEmit && vite build  → dist/
npm run preview
```

Node 20+ / npm 10+ 기준. `node_modules`, `dist` 는 커밋하지 않습니다.

## 3. 기술 스택 & 규칙

- 상단 메뉴 이름: `finder` 뷰 = **꿀통 찾기**, `studio` 뷰 = **자동화** (코드 식별자는 그대로).
- 사이트 이름은 **혁이 자동화**, 로고는 `Icons.tsx` 의 `SpongeLogo`(노란 주방 스펀지, 파비콘도 같은 도안).
- **링크를 아는 사람만 쓰는 개인용 사이트**: `index.html` 의 `robots`/`googlebot` noindex 메타를 지우지 말 것.
  (GitHub Pages 무료 플랜은 접근 제한이 없으므로 검색 노출 차단이 현실적인 최대치)

- **Vite 5 + React 18 + TypeScript(strict) + Tailwind CSS 3** — UI 라이브러리·상태관리 라이브러리 **추가 금지**(의존성 최소 유지).
- 모든 사용자 노출 문구는 **한국어**. 코드 식별자는 영어.
- 스타일은 `src/index.css` 의 `@layer components` 유틸 클래스(`card`, `btn-primary`, `btn-ghost`, `field`, `seg`, `chip`, `badge`)를 우선 재사용.
- 서버 없음 — 순수 정적 SPA. 모든 저장은 `localStorage`.
- `tsc` 옵션에 `noUnusedLocals`, `noUnusedParameters` 가 켜져 있으니 미사용 변수를 남기지 말 것.

### localStorage 키 (`src/lib/storage.ts`)

| 키 | 내용 |
|---|---|
| `svf.apiKey.v1` | YouTube Data API 키 |
| `svf.memos.v1` | `{ [videoId]: string }` 벤치마킹 메모 |
| `svf.favorites.v1` | `{ [videoId]: { savedAt, video } }` 즐겨찾기(영상 스냅샷 포함) |
| `svf.viewMode.v1` | `card` \| `table` |
| `svf.filters.v2` | 마지막 필터(검색어 제외). 기본값이 바뀌면 버전을 올릴 것 |
| `svf.studio.v1` | 제작 스튜디오 설정 전체 |
| `svf.quota.v1` | `{ day, units }` 오늘(태평양 시간) 이 브라우저에서 쓴 API 할당량 추정치 |

## 4. 디렉터리 맵

```
src/
├─ App.tsx              # 전역 상태, 검색 실행, 필터 계산, 탭/뷰 전환, CSV 내보내기
├─ types.ts             # ShortVideo, Filters, StudioConfig 등 모든 타입의 단일 출처
├─ lib/
│  ├─ youtube.ts        # search.list → videos.list → channels.list, 한국어 에러 변환
│  ├─ format.ts         # 만/억 표기, 떡상 배수, 참여율, 상대시간, ISO8601 재생시간 파싱
│  ├─ csv.ts            # CSV 빌드 + 다운로드(UTF-8 BOM)
│  ├─ storage.ts        # localStorage 안전 래퍼 + STORAGE_KEYS
│  └─ clipboard.ts      # 클립보드 복사(비보안 컨텍스트 폴백)
├─ data/
│  ├─ demo.ts           # 데모 샘플 16개(KR 12 + US 4), KEYWORD_PRESETS
│  └─ studio.ts         # TEMPLATES, GENRES, buildStudioPrompt(), parseYouTubeId()
└─ components/          # Header, FilterPanel, StatsBar, ShortCard, ShortTable,
                        # Studio, SettingsModal, Modal, States, Icons
```

### 데이터 흐름 (떡상 파인더)

1. `searchShorts({apiKey, query, region, period})` — `search.list`(maxResults=50, order=viewCount,
   `videoDuration=short`, `regionCode`, `relevanceLanguage`, `publishedAfter`)
2. 받은 videoId들로 `videos.list`(snippet, statistics, contentDetails) → **3분(181초) 초과 컷 제외** (2024.10부터 쇼츠 최대 3분)
3. 채널 ID unique → `channels.list`(snippet, statistics) → 구독자 수(비공개면 `null`), 채널 영상당 평균 조회수(총조회수÷영상수), 채널 개설일
4. 클라이언트에서 추가 필터(구독자/조회수/배수/기간/채널 나이) + 정렬. 실시간 결과에는 제목 글자 필터를 걸지 않음(YouTube가 이미 키워드로 고른 결과)
5. `nextPageToken` 으로 "쇼츠 50개 더 찾기"(검색 1회 = 100 units 추가)

지표: **채널 평균 대비**(`outlierScore`, 기본 정렬) · 구독자 대비(`multiplier`) · 시간당 조회수(`viewsPerHour`) · 참여율.
"채널" 탭은 결과를 채널 단위로 묶어 보여주며 추가 API 호출이 없다.

> 할당량: 검색 1회 = 100 units, 영상·채널 조회 1 unit. 하루 10,000 units.
> 지역/기간 변경 시 자동 재검색하므로 남용 금지. 새 기능이 API를 추가 호출하면 이 비용을 반드시 계산할 것.

## 5. 제작 스튜디오 (알파컷류 워크플로우)

`src/data/studio.ts` 의 `buildStudioPrompt(config)` 가 마크다운 프롬프트를 만들고, 사용자가 복사해
**이 터미널의 클로드코드**에 붙여넣습니다. 즉 아래 형태의 요청이 들어오면:

> "# 🎬 쇼츠 제작 요청서 — …" (앱이 생성한 프롬프트)

다음을 수행합니다:

1. 프롬프트의 **소스 링크 / 컷 구간 / 템플릿 / 후킹 문구 / 자막 시트** 를 그대로 읽고 존중할 것.
2. `backend/media/` 에 원본 다운로드 → `backend/work/` 에 오디오·srt → `backend/output/` 에 결과물.
3. 자막 시트의 타임코드는 **컷 시작점 기준 상대 시간**으로 해석.
4. 완료 후 결과 경로·길이·해상도(`ffprobe`)와 프리뷰 프레임을 보고.

템플릿 정의는 `TEMPLATES`(2줄 제목+댓글 카드형 / TOP4 랭킹형), 장르는 `GENRES`(예능·랭킹·썰·꿀팁·해외반응).
새 템플릿을 추가할 때는 `types.ts` 의 `TemplateId` 유니온과 `TEMPLATES` 배열, 스튜디오 미리보기 분기를 함께 수정.

## 6. 다음 단계 — 로컬 자동화 백엔드 (미구현)

목표: 웹 앱에서 만든 설정으로 **실제 mp4까지** 뽑는 로컬 파이프라인.

```
backend/
├─ package.json            # 또는 requirements.txt (Python 3.11)
├─ server.ts|py            # POST /api/render  { url, clipStart, clipEnd, templateId, lines[] }
├─ media/  work/  output/  # .gitignore 대상
└─ templates/              # ASS 자막 스타일, 제목/댓글 카드 오버레이 정의
```

**설치 (macOS 예시)**

```bash
brew install yt-dlp ffmpeg          # 필수
pipx install openai-whisper         # 또는 faster-whisper (권장: 빠르고 가벼움)
```

**파이프라인**

```bash
# 1) 원본
yt-dlp -f "bv*[height<=1080]+ba/b[height<=1080]" --merge-output-format mp4 \
  -o "backend/media/%(id)s.%(ext)s" "<URL>"
# 2) 오디오 (컷 구간만)
ffmpeg -ss 00:10 -to 01:00 -i backend/media/<ID>.mp4 -vn -ac 1 -ar 16000 \
  -c:a pcm_s16le backend/work/audio.wav
# 3) 받아쓰기
whisper backend/work/audio.wav --model medium --language ko \
  --output_format srt --output_dir backend/work
# 4) 세로 크롭
ffmpeg -i backend/media/<ID>.mp4 -vf "crop=ih*9/16:ih,scale=1080:1920,setsar=1" \
  -c:v libx264 -crf 20 -c:a aac backend/output/<slug>_vertical.mp4
# 5) 자막 번인(.ass) → 최종
ffmpeg -i backend/output/<slug>_vertical.mp4 -vf "ass=backend/work/<slug>.ass" \
  -c:v libx264 -crf 20 -c:a copy backend/output/<slug>.mp4
```

**설계 원칙**

- 렌더 작업은 **큐 + 진행률(SSE/WebSocket)** 로. 한 번에 하나만(ffmpeg CPU 점유).
- 실패 시 단계별 로그를 `backend/output/<slug>.log` 로 남기고 UI에서 보여줄 것.
- 웹 앱은 정적 배포이므로, 백엔드는 **localhost 전용**(`127.0.0.1` 바인딩)으로 띄우고
  CORS는 `http://localhost:5173`, `https://usma6715-oss.github.io` 만 허용.
- API 키·파일 경로를 프론트에 하드코딩하지 말 것. `.env` + `.env.example`.
- 원본 영상의 저작권은 크리에이터에게 있음. 결과물은 개인 학습·벤치마킹 용도로만.

**UI 연결 지점**: `src/components/Studio.tsx` 의 `프롬프트 복사` 옆에
"로컬 백엔드로 렌더" 버튼을 추가하고 `POST http://127.0.0.1:8787/api/render` 로 `StudioConfig` 를 전송.

## 7. 배포

- 현재 상태: **`gh-pages` 브랜치에 빌드 산출물이 올라가 있음.** 저장소 Settings → Pages 에서
  Source를 `Deploy from a branch` → `gh-pages` / `(root)` 로 한 번 지정하면 라이브가 열린다.
- Actions 자동 배포 YAML은 `docs/github-pages-workflow.yml` 에 있다(`.github/workflows/` 에 없음 —
  Pickle의 GitHub 연동이 `workflows` 권한이 없어 대신 올리지 못했기 때문). 옮기는 방법:

```bash
mkdir -p .github/workflows && cp docs/github-pages-workflow.yml .github/workflows/deploy.yml
git add .github/workflows/deploy.yml && git commit -m "ci: Pages 자동 배포" && git push
```
  이후 Settings → Pages → Source를 `GitHub Actions` 로 바꾸면 `main` push 만으로 자동 배포된다.
- `vite.config.ts` 의 `base: './'` 는 유지할 것. 저장소 이름이 바뀌어도 자산 경로가 깨지지 않게 하는 장치다.
- 수동 배포(브랜치 방식 유지 시):

```bash
npm run build && rm -rf /tmp/gh-pages && mkdir /tmp/gh-pages && cp -r dist/* /tmp/gh-pages/
touch /tmp/gh-pages/.nojekyll && cd /tmp/gh-pages && git init -b gh-pages \
  && git add -A && git commit -m build && git push -f <remote> gh-pages
```

## 8. 자주 쓰는 명령

```bash
npm run build                      # 타입 검사까지 포함. PR 전 필수
npx tsc --noEmit                   # 타입만
gh run list -R usma6715-oss/Short-viral-finder      # 배포 상태
gh run watch -R usma6715-oss/Short-viral-finder     # 배포 로그 따라가기
```

## 9. 하지 말 것

- `node_modules/`, `dist/`, 미디어 파일(`*.mp4`, `*.wav`, `*.srt`) 커밋 금지.
- API 키를 코드·README·커밋에 넣지 말 것(브라우저 localStorage에만).
- UI 라이브러리(MUI, shadcn 등)나 상태관리 라이브러리 도입 금지 — 현재 구성 유지.
- 원본 영상 재업로드/워터마크 제거 후 재배포 등 저작권 침해 목적 사용 금지.
