import type { CreditsTarget } from '../api/types.ts'
import { HOME_PATH } from '../routing/route.ts'
import { TextLink } from '../ui/TextLink.tsx'
import { StatusPage } from './StatusPage.tsx'
import { targetName } from './targetName.ts'

export function EmptyPage({ target }: { target: CreditsTarget }) {
  return (
    <StatusPage
      title="아직 촬영 전입니다"
      description={`${targetName(target)}에는 최근 1년 동안 셀 수 있는 커밋이 없습니다. 병합 커밋과 봇 커밋은 세지 않습니다.`}
    >
      <TextLink href={HOME_PATH}>다른 주소 넣기</TextLink>
    </StatusPage>
  )
}
