import { useState, type SubmitEvent } from 'react'
import { loadCredits } from '../api/creditsStore.ts'
import { Logo } from '../layout/Logo.tsx'
import { resultPath, SAMPLE } from '../routing/route.ts'
import { RisingText } from '../text/RisingText.tsx'
import { Button } from '../ui/Button.tsx'
import { TextLink } from '../ui/TextLink.tsx'
import { HeroReceipt } from './HeroReceipt.tsx'
import { parseRepositoryInput } from './repositoryInput.ts'
import { useOpenCredits } from './useOpenCredits.ts'
import './HomePage.css'

export function HomePage() {
  const [input, setInput] = useState('')
  const [invalid, setInvalid] = useState(false)
  const { opening, open } = useOpenCredits()

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const target = parseRepositoryInput(input)
    setInvalid(target === null)
    if (target !== null) {
      void open(target)
    }
  }

  // 누르기 직전에 미리 받아 두면 빈 화면 없이 바로 열린다
  function prepareSample() {
    void loadCredits(SAMPLE)
  }

  return (
    <div className="home" data-theme="white">
      <div className="home-left">
        <Logo />
        <main className="home-main">
          <h1 className="home-title">
            <RisingText lines={['우리 팀플이', '영화라면']} durationMs={900} />
          </h1>
          <p className="home-description">팀 저장소의 기여도를 영화 엔딩 크레딧으로 틀어드립니다.</p>
          <form className="home-form" onSubmit={submit} aria-busy={opening} noValidate>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="github.com/팀/저장소"
              aria-label="GitHub 조직이나 저장소 주소"
              aria-invalid={invalid}
              aria-describedby={invalid ? 'repository-error' : undefined}
              autoCapitalize="none"
              autoComplete="off"
              inputMode="url"
              spellCheck={false}
              readOnly={opening}
            />
            <Button type="submit" disabled={opening}>
              {opening ? '준비 중' : '상영하기'}
            </Button>
          </form>
          {invalid && (
            <p className="home-error" id="repository-error" role="alert">
              주소를 확인해 주세요. github.com/팀 또는 github.com/팀/저장소 모양으로 넣어 주세요.
            </p>
          )}
          <p className="home-sample">
            <TextLink href={resultPath(SAMPLE)} onPointerEnter={prepareSample} onFocus={prepareSample}>
              샘플 먼저 보기
            </TextLink>
          </p>
        </main>
        <footer className="home-footer">공개된 저장소만 사용하며, 로그인은 필요 없습니다.</footer>
      </div>
      <HeroReceipt />
    </div>
  )
}
