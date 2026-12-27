import { useEffect } from 'react'
import type { CreditsTarget, Genre } from '../api/types.ts'
import { useCredits } from '../api/useCredits.ts'
import { Logo } from '../layout/Logo.tsx'
import type { Screen } from '../routing/route.ts'
import { EmptyPage } from '../status/EmptyPage.tsx'
import { ErrorPage } from '../status/ErrorPage.tsx'
import { LoadingPage } from '../status/LoadingPage.tsx'
import { CreditsScreen } from './CreditsScreen.tsx'
import { ScreenNav } from './ScreenNav.tsx'
import { titleThemeOf } from './title/titleContent.ts'
import './ResultPage.css'

export function ResultPage({ target, screen }: { target: CreditsTarget; screen: Screen }) {
  const { result, retrying, retry } = useCredits(target)

  // 화면을 옮기면 새 화면의 처음부터 보이게 한다
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  if (result === null) {
    return <LoadingPage target={target} />
  }
  if (result.status === 'error') {
    return result.code === 'NO_COMMITS' ? (
      <EmptyPage target={target} />
    ) : (
      <ErrorPage target={target} code={result.code} retrying={retrying} onRetry={retry} />
    )
  }

  const { credits } = result
  return (
    <div className="result" data-theme={themeOf(screen, credits.genre)}>
      <Logo />
      <CreditsScreen screen={screen} credits={credits} />
      <ScreenNav target={target} screen={screen} />
    </div>
  )
}

function themeOf(screen: Screen, genre: Genre) {
  switch (screen) {
    case 'title':
      return titleThemeOf(genre)
    case 'share':
    case 'report':
      return 'white'
    case 'credits':
    case 'twist':
    case 'receipt':
      return 'ink'
  }
}
