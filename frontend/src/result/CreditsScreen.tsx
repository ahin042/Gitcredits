import type { Credits, CreditsTarget, Twist } from '../api/types.ts'
import type { ResultView, Screen } from '../routing/route.ts'
import { CreditsPage } from './credits/CreditsPage.tsx'
import { ReceiptPage } from './receipt/ReceiptPage.tsx'
import { ReportPage } from './report/ReportPage.tsx'
import { SharePage } from './share/SharePage.tsx'
import { TitlePage } from './title/TitlePage.tsx'
import { TwistPage } from './twist/TwistPage.tsx'

interface CreditsScreenProps {
  target: CreditsTarget
  screen: Screen
  view: ResultView
  twist: Twist
  credits: Credits
  // 가리기 전 이름. credits의 cast와 같은 순서다
  names: string[]
}

export function CreditsScreen({ target, screen, view, twist, credits, names }: CreditsScreenProps) {
  switch (screen) {
    case 'title':
      return <TitlePage credits={credits} />
    case 'credits':
      return <CreditsPage credits={credits} />
    case 'share':
      return <SharePage credits={credits} />
    case 'twist':
      // 다음 장으로 넘겨도 처음부터 재생한다
      return <TwistPage key={view.card} twist={twist} credits={credits} />
    case 'report':
      return <ReportPage target={target} hidden={view.hidden} me={view.me} credits={credits} />
    case 'receipt':
      return <ReceiptPage target={target} view={view} credits={credits} names={names} />
  }
}
