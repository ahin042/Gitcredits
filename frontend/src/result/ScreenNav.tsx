import type { CreditsTarget } from '../api/types.ts'
import { resultPath, type Screen } from '../routing/route.ts'
import { ButtonLink } from '../ui/Button.tsx'
import './ScreenNav.css'

// 영수증은 리포트에서만 들어가 탭에 없다
const TABS: { screen: Screen; label: string }[] = [
  { screen: 'title', label: '타이틀' },
  { screen: 'credits', label: '크레딧' },
  { screen: 'share', label: '출연 분량' },
  { screen: 'twist', label: '반전' },
  { screen: 'report', label: '리포트' },
]

interface ScreenNavProps {
  target: CreditsTarget
  screen: Screen
  // 아직 안 본 반전 장. 없으면 null이다
  nextTwist: number | null
  note: string | null
}

export function ScreenNav({ target, screen, nextTwist, note }: ScreenNavProps) {
  const next = nextOf(target, screen, nextTwist)
  return (
    <footer className="screen-nav">
      <nav className="screen-tabs" aria-label="화면 이동">
        {TABS.map((tab) => (
          <a
            key={tab.screen}
            href={resultPath(target, tab.screen)}
            aria-current={tab.screen === screen ? 'page' : undefined}
          >
            {tab.label}
          </a>
        ))}
      </nav>
      {note && <p className="screen-note">{note}</p>}
      {next && <ButtonLink href={next.href}>{next.label} 보기</ButtonLink>}
    </footer>
  )
}

function nextOf(target: CreditsTarget, screen: Screen, nextTwist: number | null) {
  if (screen === 'twist' && nextTwist !== null) {
    return { href: resultPath(target, 'twist', nextTwist), label: '다음 반전' }
  }
  const tab = TABS.findIndex((one) => one.screen === screen)
  const next = tab === -1 ? undefined : TABS[tab + 1]
  return next && { href: resultPath(target, next.screen), label: next.label }
}
