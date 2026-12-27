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
}

export function CreditsScreen({ target, screen, view, twist, credits }: CreditsScreenProps) {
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
      return <ReportPage target={target} hidden={view.hidden} credits={credits} />
    case 'receipt':
      return <ReceiptPage target={target} view={view} credits={credits} />
  }
}
