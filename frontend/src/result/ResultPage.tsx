import { useEffect } from 'react'
import type { CreditsTarget, Genre, Twist } from '../api/types.ts'
import { useCredits } from '../api/useCredits.ts'
import { Logo } from '../layout/Logo.tsx'
import type { Screen } from '../routing/route.ts'
import { EmptyPage } from '../status/EmptyPage.tsx'
import { ErrorPage } from '../status/ErrorPage.tsx'
import { LoadingPage } from '../status/LoadingPage.tsx'
import { CreditsScreen } from './CreditsScreen.tsx'
import { reportNote } from './report/reportContent.ts'
import { ScreenNav } from './ScreenNav.tsx'
import { titleThemeOf } from './title/titleContent.ts'
import { twistThemeOf } from './twist/twistContent.ts'
import './ResultPage.css'

interface ResultPageProps {
  target: CreditsTarget
  screen: Screen
  // 여러 장인 반전에서 몇 번째 장인지. 1부터 센다
  card: number
}

export function ResultPage({ target, screen, card }: ResultPageProps) {
  const { result, retrying, retry } = useCredits(target)

  // 화면을 옮기면 새 화면의 처음부터 보이게 한다
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, card])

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
  // 주소의 장이 실제보다 많으면 마지막 장을 보여준다
  const shownCard = Math.min(card, credits.twists.length)
  const twist = credits.twists[shownCard - 1]
  return (
    <div className="result" data-theme={themeOf(screen, credits.genre, twist)}>
      <Logo />
      <CreditsScreen target={target} screen={screen} twist={twist} credits={credits} />
      <ScreenNav
        target={target}
        screen={screen}
        nextTwist={shownCard < credits.twists.length ? shownCard + 1 : null}
        note={screen === 'report' ? reportNote(credits) : null}
      />
    </div>
  )
}

function themeOf(screen: Screen, genre: Genre, twist: Twist) {
  switch (screen) {
    case 'title':
      return titleThemeOf(genre)
    case 'share':
    case 'report':
      return 'white'
    case 'twist':
      return twistThemeOf(twist.type)
    case 'credits':
    case 'receipt':
      return 'ink'
  }
}
