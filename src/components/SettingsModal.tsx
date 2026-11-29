import { useEffect, useState } from 'react'
import { looksLikeApiKey } from '../lib/youtube'
import { CheckIcon, ExternalIcon, KeyIcon, TrashIcon } from './Icons'
import Modal from './Modal'

interface Props {
  open: boolean
  initialTab: 'key' | 'guide'
  apiKey: string
  onClose: () => void
  onSave: (key: string) => void
}

const GUIDE_STEPS = [
  {
    title: 'Google Cloud 콘솔에서 프로젝트 만들기',
    body: '아래 링크를 열고 "프로젝트 만들기"를 누릅니다. 이름은 아무거나(예: shorts-finder) 괜찮습니다.',
    link: 'https://console.cloud.google.com/projectcreate',
    linkLabel: '프로젝트 만들기 열기',
  },
  {
    title: 'YouTube Data API v3 사용 설정',
    body: '"사용 설정(Enable)" 버튼 한 번이면 됩니다. 무료이며 카드 등록이 필요 없습니다.',
    link: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com',
    linkLabel: 'YouTube Data API v3 열기',
  },
  {
    title: 'API 키 만들기',
    body: '"사용자 인증 정보" → "사용자 인증 정보 만들기" → "API 키"를 선택하면 AIza… 로 시작하는 키가 나옵니다.',
    link: 'https://console.cloud.google.com/apis/credentials',
    linkLabel: '사용자 인증 정보 열기',
  },
  {
    title: '(권장) 키 제한 걸기',
    body: '키를 만든 뒤 "API 제한"에서 YouTube Data API v3만 허용하고, "애플리케이션 제한 → HTTP 리퍼러"에 이 사이트 주소를 추가하면 키를 안전하게 지킬 수 있습니다.',
    link: 'https://console.cloud.google.com/apis/credentials',
    linkLabel: '키 제한 설정 열기',
  },
  {
    title: '키를 이 앱에 붙여넣기',
    body: '복사한 키를 "키 등록" 탭에 붙여넣고 저장하세요. 이 브라우저에만 저장되며, 어디로도 전송되지 않습니다.',
  },
]

export default function SettingsModal({ open, initialTab, apiKey, onClose, onSave }: Props) {
  const [tab, setTab] = useState<'key' | 'guide'>(initialTab)
  const [draft, setDraft] = useState(apiKey)
  const [reveal, setReveal] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (open) {
      setTab(initialTab)
      setDraft(apiKey)
      setReveal(false)
    }
  }, [open, initialTab, apiKey])

  const trimmed = draft.trim()
  const validShape = looksLikeApiKey(trimmed)
  const changed = trimmed !== apiKey

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trimmed)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* 클립보드 권한이 없으면 무시 */
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="YouTube Data API 키"
      subtitle="무료 · 2분이면 발급 완료 · 이 브라우저에만 저장됩니다"
    >
      <div className="seg mb-4 w-full">
        <button type="button" onClick={() => setTab('key')} className={`seg-item flex-1 ${tab === 'key' ? 'seg-item-active' : ''}`}>
          키 등록
        </button>
        <button type="button" onClick={() => setTab('guide')} className={`seg-item flex-1 ${tab === 'guide' ? 'seg-item-active' : ''}`}>
          발급 가이드
        </button>
      </div>

      {tab === 'key' ? (
        <div className="space-y-4">
          <div>
            <label htmlFor="api-key" className="label">
              API 키
            </label>
            <div className="flex gap-2">
              <input
                id="api-key"
                type={reveal ? 'text' : 'password'}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="AIzaSy…"
                autoComplete="off"
                spellCheck={false}
                className="field font-mono text-[12.5px]"
              />
              <button type="button" onClick={() => setReveal((v) => !v)} className="btn-ghost h-[38px] shrink-0 px-3 text-[12px]">
                {reveal ? '숨기기' : '보기'}
              </button>
            </div>
            {trimmed.length > 0 && (
              <p className={`mt-1.5 text-[11px] ${validShape ? 'text-emerald-400' : 'text-amber-400'}`}>
                {validShape ? '형식이 정상입니다.' : '보통 AIza로 시작하는 39자 키입니다. 복사가 잘렸는지 확인해 보세요.'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onSave(trimmed)
                onClose()
              }}
              disabled={!changed && apiKey === trimmed}
              className="btn-primary"
            >
              <KeyIcon className="h-4 w-4" />
              {apiKey ? '키 변경 저장' : '키 저장하고 시작하기'}
            </button>
            {trimmed && (
              <button type="button" onClick={handleCopy} className="btn-ghost">
                {copied ? <CheckIcon className="h-4 w-4" /> : null}
                {copied ? '복사됨' : '키 복사'}
              </button>
            )}
            {apiKey && (
              <button
                type="button"
                onClick={() => {
                  onSave('')
                  onClose()
                }}
                className="btn-ghost ml-auto text-rose-300 hover:text-rose-200"
              >
                <TrashIcon className="h-4 w-4" />
                키 삭제 (데모로 전환)
              </button>
            )}
          </div>

          <div className="space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[11.5px] leading-relaxed text-zinc-400">
            <p className="font-semibold text-zinc-300">알아두세요</p>
            <p>· 키는 브라우저 localStorage에만 저장되고, 유튜브 API 호출 외에는 어디로도 전송되지 않습니다.</p>
            <p>· 무료 할당량은 하루 10,000 units입니다. 검색 1회에 100 units가 쓰여 하루 약 100번 검색할 수 있습니다.</p>
            <p>· 사이트를 공개로 배포했다면 키 제한(HTTP 리퍼러)을 꼭 걸어 주세요. 자세한 방법은 발급 가이드 4단계.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {GUIDE_STEPS.map((step, i) => (
            <div key={step.title} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-[11.5px] font-extrabold text-white">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-zinc-100">{step.title}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-400">{step.body}</p>
                  {step.link && (
                    <a
                      href={step.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-rose-300 hover:text-rose-200"
                    >
                      {step.linkLabel}
                      <ExternalIcon className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setTab('key')}
            className="btn-primary mt-1 w-full"
          >
            <KeyIcon className="h-4 w-4" />
            발급받았어요 — 키 등록하러 가기
          </button>
        </div>
      )}
    </Modal>
  )
}
