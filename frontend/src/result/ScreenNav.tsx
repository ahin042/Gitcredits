import type { CreditsTarget } from '../api/types.ts'
import { resultPath, type Screen } from '../routing/route.ts'
import { markNext } from '../routing/transition.ts'
import { ButtonLink } from '../ui/Button.tsx'
import './ScreenNav.css'

// 영수증은 리포트에서만 들어가고 이 탭도 보이지 않는다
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
  // 이름을 가린 채로 화면을 옮긴다
  hidden: boolean
  me: string | null
  // 아직 안 본 반전 장. 없으면 null이다
  nextTwist: number | null
  note: string | null
}

export function ScreenNav({ target, screen, hidden, me, nextTwist, note }: ScreenNavProps) {
  const next = nextOf(screen, nextTwist)
  const nextPath = next && resultPath(target, next.screen, { card: next.card, hidden, me })
  return (
    <footer className="screen-nav" data-screen={screen}>
      <nav className="screen-tabs" aria-label="화면 이동">
        {TABS.map((tab) => (
          <a
            key={tab.screen}
            href={resultPath(target, tab.screen, { hidden, me })}
            aria-current={tab.screen === screen ? 'page' : undefined}
          >
            {tab.label}
          </a>
        ))}
      </nav>
      {note && <p className="screen-note">{note}</p>}
      {next && nextPath && (
        <ButtonLink href={nextPath} onClick={() => markNext(nextPath)}>
          {next.label} 보기
        </ButtonLink>
      )}
    </footer>
  )
}

function nextOf(
  screen: Screen,
  nextTwist: number | null,
): { screen: Screen; label: string; card?: number } | undefined {
  if (screen === 'twist' && nextTwist !== null) {
    return { screen, label: '다음 반전', card: nextTwist }
  }
  return TABS[TABS.findIndex((tab) => tab.screen === screen) + 1]
}
