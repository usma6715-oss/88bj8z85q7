# 🔥 쇼츠 떡상 파인더 · Shorts Viral Finder

> 구독자는 작은데 조회수는 폭발한 **YouTube 쇼츠 아웃라이어**를 찾아 벤치마킹하는 개인용 대시보드.
> 뷰트랩·블링·1of10 같은 아웃라이어 분석 툴의 핵심 흐름과, 알파컷류의 **쇼츠 제작 워크플로우**를 한 화면에 담았습니다.

**🌐 라이브 사이트:** <https://usma6715-oss.github.io/Short-viral-finder/>
**📦 저장소:** <https://github.com/usma6715-oss/Short-viral-finder>

> 저장소 이름이 `shorts-viral-finder` 로 바뀌면 라이브 주소도 `https://usma6715-oss.github.io/shorts-viral-finder/` 가 됩니다.
> 빌드 경로(`base: './'`)가 상대 경로라 **이름을 바꿔도 코드 수정 없이 그대로 동작**합니다.

---

## ⚡ 3줄 실행 (PC · 터미널)

```bash
git clone https://github.com/usma6715-oss/Short-viral-finder.git && cd Short-viral-finder
npm install
npm run dev
```

브라우저에서 <http://localhost:5173/> 을 열면 바로 **데모 모드**로 모든 기능을 써 볼 수 있습니다.
(API 키 없이도 샘플 16개로 필터·정렬·CSV·즐겨찾기·스튜디오가 모두 동작합니다.)

```bash
npm run build     # 타입 검사 + 프로덕션 빌드 (dist/)
npm run preview   # 빌드 결과 미리보기
```

---

## ✨ 핵심 기능

### 1) 이중 떡상 지표 (Outlier Detection)
| 지표 | 계산식 | 의미 |
|---|---|---|
| **떡상 배수** | `조회수 ÷ 구독자 수` | 구독자 대비 몇 배로 터졌는지. 🔥 42.5x 처럼 표시 |
| **참여율** | `(좋아요 + 댓글) ÷ 조회수` | 시청자가 얼마나 반응했는지 (댓글 유도형 콘텐츠 판별) |

### 2) 필터 & 정렬
- **키워드 검색** (`랭킹`, `예능`, `핑계고`, `썰` …)
- **빠른 키워드 프리셋 칩** — 랭킹 TOP / 예능 레전드 / 이유 ㅋㅋ / 해외 반응 / 꿀팁 / 썰
- **업로드 기간**: 최근 24시간 / 7일 / 30일 / 90일 / 전체 (`publishedAfter` 연동)
- **언어·지역**: 한국(KO) / 글로벌·미국(EN) — 해외 바이럴 짤 찾기용
- **최대 구독자**: 1만 / 3만 / 10만 이하 / 전체
- **최소 조회수**: 10만 / 50만 / 100만+
- **최소 떡상 배수**: 5배 / 10배 / 50배+
- **정렬**: 떡상 배수순 · 조회수순 · 최신순 · 참여율순

### 3) 실무 기능
- **카드 뷰 ↔ 리스트(테이블) 뷰** 전환 — 한눈에 비교하거나 표로 훑기
- **즐겨찾기(스크랩함)** 탭 — 브라우저에 영구 저장
- **CSV 내보내기** — 현재 화면 목록 그대로, 엑셀에서 한글 안 깨짐(UTF-8 BOM)
- **벤치마킹 메모** — 카드/리스트에서 바로 입력, localStorage 자동 저장
- **API 키 발급 가이드 모달** — 비개발자도 2분 안에 무료 키 발급

### 4) ✂️ 쇼츠 제작 스튜디오
떡상 파인더에서 찾은 영상의 **“쇼츠로 제작”** 버튼(또는 유튜브 링크 직접 입력)으로 진입합니다.

1. **템플릿 선택** — `@예능쟁이` 2줄 제목+댓글 카드형 / `@랭킹강·@랭킹긁` TOP4 랭킹형
2. **장르 선택** — 예능 / 랭킹 / 썰 / 꿀팁 / 해외 반응
3. **첫 3초 후킹 문구 + 자막 시트** (타임코드·역할·문구) 작성, SRT 복사
4. **9:16 미리보기**로 결과물 느낌 확인
5. **“프롬프트 복사”** → PC 터미널의 **Claude Code**에 붙여넣으면
   `yt-dlp → whisper → ffmpeg` 순서로 컷편집·자막·세로 크롭까지 이어집니다

---

## 🔑 YouTube API 키 발급 (2분, 무료)

1. <https://console.cloud.google.com/projectcreate> → 프로젝트 만들기
2. <https://console.cloud.google.com/apis/library/youtube.googleapis.com> → **사용 설정**
3. <https://console.cloud.google.com/apis/credentials> → 사용자 인증 정보 만들기 → **API 키**
4. (권장) 키 제한 → API 제한: **YouTube Data API v3**, 애플리케이션 제한: **HTTP 리퍼러**에
   `https://usma6715-oss.github.io/*`, `http://localhost:5173/*` 추가
5. 앱 우측 상단 **API 키 등록**에 붙여넣기 → 저장

- 키는 **브라우저 localStorage에만** 저장되고, YouTube API 호출 외에는 어디로도 전송되지 않습니다.
- 무료 할당량은 **하루 10,000 units**. 검색 1회 = **100 units** → 하루 약 100회 검색 가능.
  (영상/채널 상세 조회는 1 unit)

---

## 🧱 기술 스택

- **Vite 5** + **React 18** + **TypeScript** (strict)
- **Tailwind CSS 3** (다크 모던 대시보드, Pretendard 폰트 우선)
- 외부 상태관리/UI 라이브러리 없음 — 의존성 최소, 바로 `npm install && npm run dev`
- 데이터: **YouTube Data API v3**
  - `search.list` (type=video, videoDuration=short, regionCode, relevanceLanguage, publishedAfter)
  - `videos.list` (통계 + 재생시간)
  - `channels.list` (구독자 수)
- 저장: `localStorage` (API 키 / 메모 / 즐겨찾기 / 뷰 모드 / 필터 / 스튜디오 설정)

---

## 📁 프로젝트 구조

```
shorts-viral-finder/
├─ docs/github-pages-workflow.yml # GitHub Pages 자동 배포 YAML (.github/workflows/ 로 복사해 사용)
├─ CLAUDE.md                      # 클로드코드용 프로젝트 컨텍스트 / 다음 단계 가이드
├─ index.html
├─ vite.config.ts                 # base: './' (어떤 서브패스 배포에도 안전)
├─ tailwind.config.js
├─ src/
│  ├─ App.tsx                     # 상태·검색·필터·탭·CSV 오케스트레이션
│  ├─ types.ts
│  ├─ data/
│  │  ├─ demo.ts                  # 데모 샘플 16개 + 키워드 프리셋
│  │  └─ studio.ts                # 템플릿·장르·프롬프트 생성기
│  ├─ lib/
│  │  ├─ youtube.ts               # API 3단계 호출 + 에러 메시지 한국어화
│  │  ├─ format.ts                # 만/억, 배수, 참여율, 상대 시간
│  │  ├─ csv.ts                   # CSV 빌드·다운로드 (BOM)
│  │  ├─ storage.ts               # localStorage 안전 래퍼
│  │  └─ clipboard.ts
│  └─ components/                 # Header, FilterPanel, ShortCard, ShortTable,
│                                 # StatsBar, Studio, SettingsModal, States, Icons
└─ backend/                       # (예정) yt-dlp + whisper + ffmpeg 로컬 자동화
```

---

## 🚀 GitHub Pages 배포

이 저장소는 **`gh-pages` 브랜치에 빌드 결과물이 이미 올라가 있습니다.**
GitHub에서 아래 한 번만 지정하면 바로 사이트가 열립니다.

> **Settings → Pages → Build and deployment → Source: `Deploy from a branch` → Branch: `gh-pages` / `(root)` → Save**

1~2분 뒤 <https://usma6715-oss.github.io/Short-viral-finder/> 가 열립니다.

### (선택) Actions 자동 배포로 전환

워크플로우 파일 내용은 **`docs/github-pages-workflow.yml`** 에 그대로 들어 있습니다.
Pickle의 GitHub 연동에는 `workflows` 권한이 없어 이 파일만 대신 올릴 수 없었습니다. PC에서 한 번만 옮겨 주세요.

```bash
mkdir -p .github/workflows && cp docs/github-pages-workflow.yml .github/workflows/deploy.yml
git add .github/workflows/deploy.yml && git commit -m "ci: Pages 자동 배포" && git push origin main
```

그 다음 **Settings → Pages → Source: `GitHub Actions`** 로 바꾸면, 이후부터는 `main` push 만으로 자동 배포됩니다.
(이후 `gh-pages` 브랜치는 지워도 됩니다.)

```bash
git add -A && git commit -m "..." && git push origin main   # → 자동 배포

---

## ⚠️ 참고

- 이 도구는 **벤치마킹·리서치용**입니다. 원본 영상의 저작권은 각 크리에이터에게 있으며,
  재업로드·무단 편집물 배포는 하지 마세요.
- YouTube API 약관상 검색 결과 캐싱에는 제한이 있습니다. 개인용도로만 사용하세요.
- 쇼츠 판별은 `videoDuration=short` + 재생시간 60초 이하로 이중 확인합니다.
