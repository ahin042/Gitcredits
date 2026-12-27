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

export function ScreenNav({ target, screen }: { target: CreditsTarget; screen: Screen }) {
  const next = TABS[TABS.findIndex((tab) => tab.screen === screen) + 1]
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
      {next && <ButtonLink href={resultPath(target, next.screen)}>{next.label} 보기</ButtonLink>}
    </footer>
  )
}
