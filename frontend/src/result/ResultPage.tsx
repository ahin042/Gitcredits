import { useEffect } from 'react'
import type { CreditsTarget, Genre, Twist } from '../api/types.ts'
import { useCredits } from '../api/useCredits.ts'
import { Logo } from '../layout/Logo.tsx'
import type { ResultView, Screen } from '../routing/route.ts'
import { EmptyPage } from '../status/EmptyPage.tsx'
import { ErrorPage } from '../status/ErrorPage.tsx'
import { LoadingPage } from '../status/LoadingPage.tsx'
import { CreditsScreen } from './CreditsScreen.tsx'
import { hideNames } from './receipt/hideNames.ts'
import { reportNote } from './report/reportContent.ts'
import { ScreenNav } from './ScreenNav.tsx'
import { titleThemeOf } from './title/titleContent.ts'
import { twistThemeOf } from './twist/twistContent.ts'
import './ResultPage.css'

interface ResultPageProps {
  target: CreditsTarget
  screen: Screen
  view: ResultView
}

export function ResultPage({ target, screen, view }: ResultPageProps) {
  const { result, retrying, retry } = useCredits(target)

  // 화면을 옮기면 새 화면의 처음부터 보이게 한다
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, view.card])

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

  // 이름은 여기서 한 번만 가려 어느 화면에도 남지 않게 한다
  const credits = view.hidden ? hideNames(result.credits, view.me) : result.credits
  // 주소의 장이 실제보다 많으면 마지막 장을 보여준다
  const shownCard = Math.min(view.card, credits.twists.length)
  const twist = credits.twists[shownCard - 1]
  return (
    <div className="result" data-theme={themeOf(screen, view, credits.genre, twist)}>
      <Logo />
      <CreditsScreen
        target={target}
        screen={screen}
        view={view}
        twist={twist}
        credits={credits}
        names={result.credits.cast.map(({ name }) => name)}
      />
      {screen !== 'receipt' && (
        <ScreenNav
          target={target}
          screen={screen}
          hidden={view.hidden}
          me={view.me}
          nextTwist={shownCard < credits.twists.length ? shownCard + 1 : null}
          note={screen === 'report' ? reportNote(credits) : null}
        />
      )}
    </div>
  )
}

function themeOf(screen: Screen, { paper }: ResultView, genre: Genre, twist: Twist) {
  switch (screen) {
    case 'title':
      return titleThemeOf(genre)
    case 'share':
    case 'report':
      return 'white'
    case 'twist':
      return twistThemeOf(twist.type)
    case 'credits':
      return 'ink'
    case 'receipt':
      // 종이가 배경에 묻히지 않게 한다
      return paper === 'white' ? 'ink' : 'yellow'
  }
}
