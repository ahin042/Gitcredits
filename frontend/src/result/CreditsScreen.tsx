import type { Credits } from '../api/types.ts'
import type { Screen } from '../routing/route.ts'
import { CreditsPage } from './credits/CreditsPage.tsx'
import { TitlePage } from './title/TitlePage.tsx'

export function CreditsScreen({ screen, credits }: { screen: Screen; credits: Credits }) {
  switch (screen) {
    case 'title':
      return <TitlePage credits={credits} />
    case 'credits':
      return <CreditsPage credits={credits} />
    // 나머지 화면은 다음 단계에서 만든다
    case 'share':
    case 'twist':
    case 'report':
    case 'receipt':
      return (
        <main style={{ flex: 1, padding: 'var(--page-padding)' }}>
          <p>아직 준비 중인 화면입니다.</p>
        </main>
      )
  }
}
