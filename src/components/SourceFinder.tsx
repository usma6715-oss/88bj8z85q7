import { useEffect, useState } from 'react'
import { IMAGE_SEARCH, SOURCE_PLATFORMS, cleanTitleForSearch, youtubeThumb } from '../lib/sources'
import { SearchIcon } from './Icons'

interface Props {
  /** 참고 영상 제목 — 검색어 기본값으로 정리해서 넣는다 */
  title: string
  /** 유튜브 영상 ID. 있으면 썸네일 역이미지 검색 버튼을 보여 준다 */
  videoId?: string | null
  compact?: boolean
}

/**
 * 원본 찾기: 짜깁기(랭킹) 쇼츠 속 장면의 원본 영상을 플랫폼별로 검색.
 * 장면 하나하나를 설명하는 단어로 바꿔 검색하면 더 정확하다.
 */
export default function SourceFinder({ title, videoId, compact = false }: Props) {
  const [query, setQuery] = useState(() => cleanTitleForSearch(title))

  // 다른 영상으로 바뀌면 검색어도 새로 채운다
  useEffect(() => {
    setQuery(cleanTitleForSearch(title))
  }, [title])

  const q = query.trim()

  return (
    <section className={`rounded-xl border border-white/[0.07] bg-black/25 ${compact ? 'p-3' : 'p-3.5'}`}>
      <div className="flex items-center gap-1.5">
        <SearchIcon className="h-3.5 w-3.5 text-amber-300" />
        <h3 className="text-[12.5px] font-extrabold text-white">원본 찾기</h3>
        <span className="text-[10.5px] text-zinc-500">짜깁기 속 장면의 원본을 플랫폼별로 검색</span>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="장면을 설명하는 단어 (예: 강아지 수영, 무한도전 조정)"
        className="field mt-2 text-[12.5px]"
        aria-label="원본 검색어"
      />
      <p className="mt-1 text-[10.5px] leading-relaxed text-zinc-500">
        랭킹 쇼츠는 여러 영상을 이어 붙인 것이라, 순위별 장면을 하나씩 설명하는 단어로 바꿔 검색하면 더 잘 찾아져요.
      </p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {SOURCE_PLATFORMS.map((p) =>
          q ? (
            <a
              key={p.id}
              href={p.url(q)}
              target="_blank"
              rel="noopener noreferrer"
              className="chip"
              title={p.needsLogin ? '로그인해야 결과가 보여요' : undefined}
            >
              {p.label}
              {p.needsLogin && <span className="text-[9.5px] text-zinc-500">로그인</span>}
            </a>
          ) : (
            <span key={p.id} className="chip cursor-not-allowed opacity-40">
              {p.label}
            </span>
          ),
        )}
      </div>

      {videoId && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] font-semibold text-zinc-500">썸네일로 비슷한 장면 찾기</span>
          {IMAGE_SEARCH.map((s) => (
            <a
              key={s.id}
              href={s.url(youtubeThumb(videoId))}
              target="_blank"
              rel="noopener noreferrer"
              className="chip"
            >
              {s.label}
            </a>
          ))}
        </div>
      )}

      <p className="mt-2.5 text-[10px] leading-relaxed text-zinc-600">
        찾은 원본은 출처·원작자 확인용이에요. 자동화로 만드는 영상에는 원본 장면을 넣지 않으며, 장면을 쓰려면 원작자 허락이 필요해요.
      </p>
    </section>
  )
}
