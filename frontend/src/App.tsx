import { creditsKey } from './api/creditsStore.ts'
import type { CreditsTarget } from './api/types.ts'
import { useCredits } from './api/useCredits.ts'
import { Logo } from './layout/Logo.tsx'
import { resultPath, SAMPLE } from './routing/route.ts'
import { useRoute } from './routing/useRoute.ts'
import { EmptyPage } from './status/EmptyPage.tsx'
import { ErrorPage } from './status/ErrorPage.tsx'
import { LoadingPage } from './status/LoadingPage.tsx'
import { StatusPage } from './status/StatusPage.tsx'
import { count } from './text/format.ts'
import { ButtonLink } from './ui/Button.tsx'

// 첫 화면과 결과 화면을 만들기 전까지 연결만 확인하는 임시 화면
function App() {
  const route = useRoute()
  if (route.name === 'home') {
    return (
      <StatusPage title="우리 팀플이 영화라면" description="첫 화면은 다음 단계에서 만듭니다.">
        <ButtonLink href={resultPath(SAMPLE)}>샘플 먼저 보기</ButtonLink>
      </StatusPage>
    )
  }
  return <Result key={creditsKey(route.target)} target={route.target} />
}

function Result({ target }: { target: CreditsTarget }) {
  const { result, retrying, retry } = useCredits(target)
  if (result === null) {
    return <LoadingPage target={target} />
  }
  if (result.status === 'success') {
    const { owner, total, memberCount } = result.credits
    return (
      <div data-theme="yellow" style={{ minHeight: '100dvh' }}>
        <Logo />
        <p style={{ padding: 'var(--page-padding)' }}>
          {owner}, 커밋 {count(total)}회, {memberCount}명
        </p>
      </div>
    )
  }
  if (result.code === 'NO_COMMITS') {
    return <EmptyPage target={target} />
  }
  return <ErrorPage target={target} code={result.code} retrying={retrying} onRetry={retry} />
}

export default App
