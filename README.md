# 혁이 자동화

> **구독자는 적은데 조회수가 터진 랭킹 쇼츠**를 찾고(꿀통 찾기),
> 그 영상의 **구성만 벤치마킹해서 내 랭킹 쇼츠를 자동으로 만드는**(자동화) 개인용 도구입니다.

> 링크를 아는 사람만 쓰는 **개인용 사이트**라 라이브 주소는 여기에 적지 않습니다.
> 빌드 경로(`base: './'`)가 상대 경로라 저장소 이름을 바꿔도 코드 수정 없이 그대로 동작합니다.

---

## 실행 (PC · 터미널)

```bash
git clone <이 저장소 주소> && cd <저장소 폴더>
npm install
npm run dev        # http://localhost:5173/  — API 키 없이도 데모 샘플로 바로 써 볼 수 있음
npm run build      # 타입 검사 + 프로덕션 빌드 (dist/)
```

---

## 화면은 두 개

### 1) 꿀통 찾기
- 검색어(기본 `랭킹`) + **업로드 기간**(7일·30일·90일·전체, 기본 30일) + **구독자**(1만·10만 이하·전체, 기본 10만 이하) + 지역(한국·해외)
- 결과는 **구독자 대비 배수**(`조회수 ÷ 구독자 수`)가 높은 순 — "구독자 적은데 조회수 많은" 그대로
- **영상 / 채널** 보기 전환: 채널 보기는 꿀통 영상이 여러 개 걸린 채널을 위로
- 카드를 누르면 사이트 안에서 바로 재생 + **원본 찾기**
- **이 구성으로 만들기 →** 를 누르면 자동화 탭으로 넘어감
- **50개 더 찾기** (검색 1회 = 할당량 100 units)

### 2) 자동화
1. **참고할 영상** — 꿀통 찾기에서 넘어오거나 링크 붙여넣기. 구성만 분석(순위 수·첫 3초 후킹·템포·자막 스타일)
2. **내가 만들 랭킹 쇼츠** — 주제 + TOP 3/5/7/10 + 순위 항목(비워 두면 AI가 조사해서 채움)
3. **자동 제작 프롬프트 복사** → PC에서 `claude` 실행 후 붙여넣기 →
   대본 → 한국어 TTS 내레이션 → 텍스트 카드/무료 스톡 화면 → 자막 번인 → `backend/output/*.mp4`

> 결과물은 **내 대본·내레이션·직접 만든 화면**으로 만드는 새 영상입니다. 참고 영상이나 그 안의 원본 장면은 넣지 않습니다.

### 원본 찾기
랭킹 쇼츠는 여러 영상을 이어 붙인 짜깁기라, 장면별 원본을 찾을 수 있게 했습니다.
- 키워드 하나로 **유튜브 · 틱톡 · 인스타그램 · X · 더우인 · 빌리빌리 · 구글 동영상 · 네이버 동영상** 검색 페이지 열기
- 썸네일로 **구글 렌즈 · 얀덱스** 역이미지 검색
- 제목에서 `랭킹`, `TOP 5`, `#shorts`, 이모지 등을 자동으로 걷어 낸 검색어를 채워 줌 — 장면을 설명하는 단어로 바꾸면 더 정확
- 출처·원작자 확인용입니다. 원본 장면을 쓰려면 원작자 허락이 필요합니다.

---

## YouTube API 키 (무료, 2분)

1. <https://console.cloud.google.com/projectcreate> → 프로젝트 만들기
2. <https://console.cloud.google.com/apis/library/youtube.googleapis.com> → **사용 설정**
3. <https://console.cloud.google.com/apis/credentials> → 사용자 인증 정보 만들기 → **API 키**
4. (권장) 키 제한 → API 제한: YouTube Data API v3, 애플리케이션 제한: HTTP 리퍼러에 사이트 주소와 `http://localhost:5173/*`
5. 사이트 오른쪽 위 **API 키 등록**에 붙여넣기

- 키는 브라우저 localStorage에만 저장되고 YouTube API 호출 외에는 어디로도 보내지 않습니다.
- 무료 할당량은 하루 10,000 units, 검색 1회 = 100 units → 하루 약 100번 검색.

---

## 구조

```
src/
├─ App.tsx                  # 상태·검색·필터·탭 전환
├─ types.ts
├─ data/
│  ├─ demo.ts               # 데모 샘플(랭킹 쇼츠) + 키워드 프리셋
│  └─ studio.ts             # 자동 제작 프롬프트 생성기
├─ lib/
│  ├─ youtube.ts            # search → videos → channels 3단계 호출
│  ├─ sources.ts            # 원본 찾기: 플랫폼별 검색 URL, 제목 정리
│  ├─ format.ts · quota.ts · storage.ts · clipboard.ts
└─ components/              # Header, FilterPanel, ShortCard, ChannelList, PreviewModal,
                            # SourceFinder, Studio, SettingsModal, Modal, States, Icons
```

## 배포

`gh-pages` 브랜치에 빌드 결과물(`dist/`)을 올리는 방식입니다. Settings → Pages → Source: `Deploy from a branch` → `gh-pages` / `(root)`.
자세한 절차는 `CLAUDE.md` 참고.
