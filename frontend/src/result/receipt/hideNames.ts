import type { Credits, Twist } from '../../api/types.ts'

// 팀원 이름을 커밋이 많은 순서대로 "팀원 1", "팀원 2"로 바꾼다. me가 있으면 그 이름만 남긴다
export function hideNames(credits: Credits, me: string | null = null): Credits {
  return {
    ...credits,
    cast: credits.cast.map((member, index) => ({
      ...member,
      name: member.name === me ? me : hiddenName(index),
    })),
    twists: credits.twists.map((twist) => hideTwist(twist, credits, me)),
  }
}

function hideTwist(twist: Twist, credits: Credits, me: string | null): Twist {
  return {
    ...twist,
    member: hideMember(twist, credits, me),
    bars: hasMemberBars(twist)
      ? twist.bars.map((bar, index) => ({ ...bar, label: bar.label === me ? me : hiddenName(index) }))
      : twist.bars,
  }
}

function hideMember({ type, member }: Twist, { cast, memberCount }: Credits, me: string | null): string | null {
  if (member === null || member === me) {
    return member
  }
  if (type === 'LAST_NAME') {
    return hiddenName(memberCount - 1)
  }
  const index = cast.findIndex(({ name }) => name === member)
  // 화면에 나오는 8명 밖의 사람은 몇 번째인지 알 수 없다
  return index === -1 ? '다른 팀원' : hiddenName(index)
}

// 막대가 기간이 아니라 팀원인 반전
function hasMemberBars({ type }: Twist): boolean {
  return type === 'TWO_DID_ALL' || type === 'SMALL_GAP'
}

function hiddenName(index: number): string {
  return `팀원 ${index + 1}`
}
