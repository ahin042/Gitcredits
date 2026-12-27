import type { CreditsErrorCode } from '../api/client.ts'
import type { CreditsTarget } from '../api/types.ts'
import { HOME_PATH } from '../routing/route.ts'
import { Button } from '../ui/Button.tsx'
import { TextLink } from '../ui/TextLink.tsx'
import { StatusPage } from './StatusPage.tsx'
import { targetName } from './targetName.ts'

// 커밋이 없는 것은 오류가 아니라서 EmptyPage로 보여준다
type ErrorCode = Exclude<CreditsErrorCode, 'NO_COMMITS'>

interface ErrorPageProps {
  target: CreditsTarget
  code: ErrorCode
  retrying: boolean
  onRetry: () => void
}

export function ErrorPage({ target, code, retrying, onRetry }: ErrorPageProps) {
  const { title, description, canRetry } = messageOf(target, code)
  return (
    <StatusPage title={title} description={description}>
      {canRetry && (
        <Button onClick={onRetry} disabled={retrying}>
          {retrying ? '다시 시도 중' : '다시 시도'}
        </Button>
      )}
      <TextLink href={HOME_PATH}>다른 주소 넣기</TextLink>
    </StatusPage>
  )
}

function messageOf(target: CreditsTarget, code: ErrorCode) {
  switch (code) {
    case 'INVALID_TARGET':
      return {
        title: '주소를 확인해 주세요',
        description: 'github.com/팀 또는 github.com/팀/저장소 모양으로 넣어 주세요.',
        canRetry: false,
      }
    case 'PERSONAL_ACCOUNT':
      return {
        title: '저장소까지 넣어 주세요',
        description: `${target.owner} 계정은 조직이 아니라 개인 계정입니다. ${target.owner}/저장소 모양으로 넣어 주세요.`,
        canRetry: false,
      }
    case 'NOT_FOUND':
      return {
        title: '없는 작품입니다',
        description: `GitHub에서 ${targetName(target)} 주소를 찾을 수 없습니다. 이름이 맞는지, 공개된 곳인지 확인해 주세요.`,
        canRetry: false,
      }
    case 'RATE_LIMITED':
      return {
        title: '지금 조회가 많습니다',
        description: 'GitHub 사용량을 넘었습니다. 잠시 후 다시 시도해 주세요.',
        canRetry: true,
      }
    case 'TIMEOUT':
      return {
        title: '응답이 늦어지고 있습니다',
        description: 'GitHub에서 제때 답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.',
        canRetry: true,
      }
    case 'NOT_AUTHORIZED':
    case 'UNAVAILABLE':
      return {
        title: '지금은 상영할 수 없습니다',
        description: '커밋 기록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
        canRetry: true,
      }
  }
}
