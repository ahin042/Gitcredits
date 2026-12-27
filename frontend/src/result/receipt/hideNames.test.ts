import { describe, expect, it } from 'vitest'
import type { Credits, Twist, TwistType } from '../../api/types.ts'
import { hideNames } from './hideNames.ts'

const NAMES = ['김하루', '이바다', '박노을']

const twistOf = (type: TwistType, member: string | null, labels: string[]) =>
  ({ type, member, bars: labels.map((label) => ({ label, count: 1, highlighted: false })) }) as Twist

const creditsOf = (...twists: Twist[]) =>
  ({ memberCount: 11, cast: NAMES.map((name) => ({ name, count: 1 })), twists }) as Credits

describe('hideNames', () => {
  it('팀원을 순서대로 번호로 바꾼다', () => {
    expect(hideNames(creditsOf()).cast.map(({ name }) => name)).toEqual(['팀원 1', '팀원 2', '팀원 3'])
  })

  it.each<TwistType>(['TWO_DID_ALL', 'SMALL_GAP'])('%s의 막대 이름도 바꾼다', (type) => {
    const [twist] = hideNames(creditsOf(twistOf(type, null, NAMES))).twists

    expect(twist.bars.map(({ label }) => label)).toEqual(['팀원 1', '팀원 2', '팀원 3'])
    expect(twist.member).toBeNull()
  })

  it('반전의 주인공은 크레딧과 같은 번호를 쓰고 기간 이름은 그대로 둔다', () => {
    const [twist] = hideNames(creditsOf(twistOf('LATECOMER', '이바다', ['1주', '2주']))).twists

    expect(twist.member).toBe('팀원 2')
    expect(twist.bars.map(({ label }) => label)).toEqual(['1주', '2주'])
  })

  it('이름만 올린 사람은 전체에서 마지막 번호다', () => {
    expect(hideNames(creditsOf(twistOf('LAST_NAME', '정솔', ['1주']))).twists[0].member).toBe('팀원 11')
  })

  it('화면에 없는 사람도 이름을 남기지 않는다', () => {
    expect(hideNames(creditsOf(twistOf('SOLO_REPOSITORY', '정솔', []))).twists[0].member).toBe('다른 팀원')
  })

  it('내 이름은 남기고 나머지는 원래 번호로 가린다', () => {
    const { cast, twists } = hideNames(
      creditsOf(twistOf('TWO_DID_ALL', null, NAMES), twistOf('LATECOMER', '이바다', ['1주']), twistOf('LAST_NAME', '정솔', [])),
      '이바다',
    )

    expect(cast.map(({ name }) => name)).toEqual(['팀원 1', '이바다', '팀원 3'])
    expect(twists[0].bars.map(({ label }) => label)).toEqual(['팀원 1', '이바다', '팀원 3'])
    expect(twists.map(({ member }) => member)).toEqual([null, '이바다', '팀원 11'])
  })

  it('내 이름이 결과에 없으면 모두 가린다', () => {
    expect(hideNames(creditsOf(), '한별').cast.map(({ name }) => name)).toEqual(['팀원 1', '팀원 2', '팀원 3'])
  })

  it('원래 결과는 바꾸지 않는다', () => {
    const credits = creditsOf(twistOf('TWO_DID_ALL', null, NAMES))
    hideNames(credits)

    expect(credits.cast[0].name).toBe('김하루')
    expect(credits.twists[0].bars[0].label).toBe('김하루')
  })
})
