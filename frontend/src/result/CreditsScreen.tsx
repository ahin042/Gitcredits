import type { Credits, CreditsTarget, Twist } from '../api/types.ts'
import type { Screen } from '../routing/route.ts'
import { CreditsPage } from './credits/CreditsPage.tsx'
import { ReportPage } from './report/ReportPage.tsx'
import { SharePage } from './share/SharePage.tsx'
import { TitlePage } from './title/TitlePage.tsx'
import { TwistPage } from './twist/TwistPage.tsx'

interface CreditsScreenProps {
  target: CreditsTarget
  screen: Screen
  twist: Twist
  credits: Credits
}

export function CreditsScreen({ target, screen, twist, credits }: CreditsScreenProps) {
  switch (screen) {
    case 'title':
      return <TitlePage credits={credits} />
    case 'credits':
      return <CreditsPage credits={credits} />
    case 'share':
      return <SharePage credits={credits} />
    case 'twist':
      return <TwistPage twist={twist} credits={credits} />
    case 'report':
      return <ReportPage target={target} credits={credits} />
    // 영수증은 다음 단계에서 만든다
    case 'receipt':
      return (
        <main style={{ flex: 1, padding: 'var(--page-padding)' }}>
          <p>아직 준비 중인 화면입니다.</p>
        </main>
      )
  }
}
