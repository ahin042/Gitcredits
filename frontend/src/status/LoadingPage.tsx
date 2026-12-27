import type { CreditsTarget } from '../api/types.ts'
import { Logo } from '../layout/Logo.tsx'
import { targetName } from './targetName.ts'
import './LoadingPage.css'

// 결과 주소로 바로 들어왔을 때만 보인다. 금방 끝나면 안내 없이 지나간다
export function LoadingPage({ target }: { target: CreditsTarget }) {
  return (
    <div data-theme="white" aria-busy="true">
      <Logo />
      <p className="loading-text">
        {targetName(target)}의 1년 기록을 모으고 있습니다. 커밋이 많으면 10초쯤 걸립니다.
      </p>
    </div>
  )
}
