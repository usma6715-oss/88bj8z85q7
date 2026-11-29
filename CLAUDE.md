# CLAUDE.md — 혁이 자동화

이 문서는 **클로드코드(Claude Code)** 가 이 저장소에서 작업할 때 읽는 프로젝트 컨텍스트입니다.
사용자(최재혁 / `@usma6715-oss`)가 PC에서 `claude` 를 실행해 이 프로젝트를 이어서 개발합니다.

- 링크를 아는 사람만 쓰는 개인용 사이트. **라이브 주소·저장소 이름을 README, 코드, 커밋 메시지에 적지 말 것**
  (저장소가 공개라 주소가 그대로 노출됨). 라이브 주소는 `https://<아이디>.github.io/<저장소 이름>/`.

---

## 1. 한 줄 요약

**꿀통 찾기**: YouTube Data API v3로 *구독자는 적은데 조회수가 터진 랭킹 쇼츠*를 찾아 구독자 대비 배수 순으로 보여 준다.
**자동화**: 찾은 영상의 *구성만* 벤치마킹해, 내 주제·순위로 새 랭킹 쇼츠를 만드는 Claude Code 프롬프트를 만든다.
**원본 찾기**: 짜깁기 쇼츠 속 장면의 원본을 플랫폼별 검색 링크로 찾는다(출처 확인용).

**단순함이 최우선** — 사용자가 "복잡하다"고 해서 2026-11-29에 통계 카드·테이블·CSV·메모·즐겨찾기·세부 필터를 걷어냈다.
기능을 더할 때는 화면에 버튼·선택지가 늘어나는지 먼저 따질 것.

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
| `svf.filters.v3` | `{ region, period, maxSubs }` (검색어는 저장 안 함, 지역별 기본값 `랭킹`/`ranking`) |
| `svf.studio.v2` | 자동화 입력 `StudioConfig` 전체 |
| `svf.quota.v1` | `{ day, units }` 오늘(태평양 시간) 이 브라우저에서 쓴 API 할당량 추정치 |

구조나 기본값이 바뀌면 **키 버전을 올릴 것**(예전 저장값이 새 상태에 섞이지 않게).
예전 키(`svf.memos.v1`, `svf.favorites.v1`, `svf.viewMode.v1`, `svf.filters.v1~2`, `svf.studio.v1`)는 더 이상 읽지 않는다.

## 4. 디렉터리 맵

```
src/
├─ App.tsx              # 전역 상태, 검색 실행, 필터 계산, 영상/채널 탭, 꿀통 → 자동화 연결(handleBenchmark)
├─ types.ts             # ShortVideo, Filters, StudioConfig 등 모든 타입의 단일 출처
├─ lib/
│  ├─ youtube.ts        # search.list → videos.list → channels.list, 한국어 에러 변환
│  ├─ sources.ts        # 원본 찾기: 플랫폼별 검색 URL, 역이미지 검색, 제목 정리(cleanTitleForSearch)
│  ├─ format.ts         # 만/억 표기, 구독자 대비 배수, 채널 평균 대비, 상대시간, 재생시간 파싱
│  ├─ quota.ts          # 오늘 쓴 할당량 추정
│  ├─ storage.ts        # localStorage 안전 래퍼 + STORAGE_KEYS
│  └─ clipboard.ts      # 클립보드 복사(비보안 컨텍스트 폴백)
├─ data/
│  ├─ demo.ts           # 데모 샘플 16개(랭킹 쇼츠, KR 12 + US 4), DEFAULT_QUERY, 키워드 프리셋
│  └─ studio.ts         # COUNT_OPTIONS, buildStudioPrompt(), parseYouTubeId()
└─ components/          # Header, FilterPanel, ShortCard, ChannelList, PreviewModal, SourceFinder,
                        # Studio, SettingsModal, Modal, States, Icons
```

### 데이터 흐름 (꿀통 찾기)

1. `searchShorts({apiKey, query, region, period})` — `search.list`(maxResults=50, order=viewCount,
   `videoDuration=short`, `regionCode`, `relevanceLanguage`, `publishedAfter`)
2. 받은 videoId들로 `videos.list`(snippet, statistics, contentDetails) → **3분(181초) 초과 컷 제외** (2024.10부터 쇼츠 최대 3분)
3. 채널 ID unique → `channels.list`(snippet, statistics) → 구독자 수(비공개면 `null`), 채널 영상당 평균 조회수(총조회수÷영상수), 채널 개설일
4. 클라이언트에서 구독자 상한·기간 필터 후 **구독자 대비 배수(`multiplier`) 높은 순** 고정 정렬.
   실시간 결과에는 제목 글자 필터를 걸지 않음(YouTube가 이미 키워드로 고른 결과). 데모에서만 글자 필터.
5. `nextPageToken` 으로 "50개 더 찾기"(검색 1회 = 100 units 추가)

카드에는 구독자 대비 배수 하나만 크게. 채널 평균 대비(`outlierScore`)는 재생 팝업에서만 보조로.
"채널" 탭은 결과를 채널 단위로 묶어 보여주며 추가 API 호출이 없다.

> 할당량: 검색 1회 = 100 units, 영상·채널 조회 1 unit. 하루 10,000 units.
> 지역/기간 변경 시 자동 재검색하므로 남용 금지. 새 기능이 API를 추가 호출하면 이 비용을 반드시 계산할 것.

## 5. 자동화 — "🏆 랭킹 쇼츠 자동 제작 요청" 프롬프트를 받았을 때

`src/data/studio.ts` 의 `buildStudioPrompt(config)` 가 만든 프롬프트를 사용자가 이 터미널에 붙여넣는다.
아래 형태의 요청이 들어오면:

> "# 🏆 랭킹 쇼츠 자동 제작 요청 — …"

**핵심 원칙: 참고 영상은 구성만 분석한다. 결과물에 참고 영상이나 그 속 원본 장면의 화면·음성을 넣지 않는다.**

1. **참고 영상 분석** — 영상 파일은 받지 않는다. 자막·메타데이터만:
   `yt-dlp --skip-download --write-auto-subs --write-subs --sub-langs "ko.*,en.*" --sub-format vtt --write-info-json -o "backend/work/ref/%(id)s.%(ext)s" "<URL>"`
   → 항목 수, 순위 공개 순서, 항목당 길이, 첫 3초 후킹 구조, 자막 스타일, CTA를 `backend/work/ref/<id>_analysis.md` 에 정리.
2. **대본** — 주제·순위 항목을 존중하고 빈 순위는 사실 위주로 조사해 채움 → `backend/work/<slug>/script.md`.
   후킹은 참고 영상의 *구조*만 따르고 문장은 새로 쓴다.
3. **내레이션** — 설치된 TTS 중 **한국어를 실제로 지원하는 것**을 확인해서 사용. 없으면 설치 방법을 안내하고 자막만으로 진행.
   (참고: VOICEVOX는 일본어 엔진이라 한국어 내레이션에는 맞지 않음)
4. **화면** — 직접 만든 텍스트·도형 카드 / 무료 라이선스 스톡(Pexels·Pixabay 등, 출처를 `_credits.txt` 에 기록) / `backend/assets/` 의 사용자 이미지.
5. **합성** — ffmpeg로 9:16 1080x1920, 30~50초, .ass 자막 번인 → `backend/output/<slug>.mp4`.
6. **보고** — `ffprobe` 해상도·길이, 프레임 캡처 3장(`backend/output/<slug>_preview/`), 경로·스톡 출처 표.

워터마크 제거, 참고 영상 다운로드·크롭·재편집은 하지 않는다(요청받아도 거절하고 위 방식을 안내).

## 6. 원본 찾기 (`lib/sources.ts`, `components/SourceFinder.tsx`)

- 플랫폼별 **검색 페이지 URL만** 만들어 새 탭으로 연다(유튜브·틱톡·인스타그램·X·더우인·빌리빌리·구글·네이버, 썸네일 역이미지: 구글 렌즈·얀덱스).
  사이트는 영상을 받거나 저장하지 않는다. 플랫폼 URL 형식이 바뀌면 `SOURCE_PLATFORMS` 만 고치면 된다.
- `cleanTitleForSearch()` 가 제목에서 `랭킹`, `TOP N`, `#태그`, 이모지, 기호를 걷어 기본 검색어를 만든다.
- 용도는 출처·원작자 확인. 화면 문구에도 "원본 장면을 쓰려면 원작자 허락 필요"를 유지할 것.

### (미구현) 로컬 렌더 백엔드
나중에 버튼 하나로 mp4까지 뽑고 싶다면: `backend/server` 를 `127.0.0.1` 전용으로 띄우고 `POST /api/render` 에 `StudioConfig` 를 보낸다.
파이프라인은 §5와 같다(참고 영상 화면 미사용). 큐 1개 + 진행률(SSE), 단계별 로그 `backend/output/<slug>.log`.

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
gh run list      # 배포 상태 (저장소 폴더 안에서)
gh run watch     # 배포 로그 따라가기
```

## 9. 하지 말 것

- `node_modules/`, `dist/`, 미디어 파일(`*.mp4`, `*.wav`, `*.srt`) 커밋 금지.
- API 키를 코드·README·커밋에 넣지 말 것(브라우저 localStorage에만).
- UI 라이브러리(MUI, shadcn 등)나 상태관리 라이브러리 도입 금지 — 현재 구성 유지.
- 원본 영상 재업로드/워터마크 제거 후 재배포 등 저작권 침해 목적 사용 금지.
- 자동화 결과물에 참고 영상·원본 장면을 넣는 기능(다운로드·크롭·재편집) 추가 금지.
