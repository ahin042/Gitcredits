import { describe, expect, it } from 'vitest'
import type { CastMember, Credits, Genre } from '../../api/types.ts'
import { titleContent, titleWidth } from './titleContent.ts'

function member(count: number, rest: Partial<CastMember> = {}): CastMember {
  return { name: '가상 팀원', role: 'LEAD', count, share: 0, repositories: [], counts: [], ...rest }
}

function contentOf(genre: Genre, rest: Partial<Credits> = {}) {
  return titleContent({
    owner: 'sample-team',
    repository: null,
    genre,
    total: 2000,
    memberCount: 4,
    weeks: 8,
    activeWeeks: 8,
    periods: ['1주'],
    cast: [member(1200), member(700), member(80), member(20)],
    ...rest,
  } as Credits)
}

describe('titleContent', () => {
  it('조직은 조직 이름, 저장소는 저장소 이름과 기간을 쓴다', () => {
    expect(contentOf('OMNIBUS').heading).toBe('sample-team, 8주간의 기록')
    expect(contentOf('OMNIBUS', { repository: 'movie-web' }).heading).toBe('movie-web, 8주간의 기록')
  })

  it('긴 이름은 뒤를 줄인다', () => {
    expect(contentOf('OMNIBUS', { repository: 'a'.repeat(31) }).heading).toBe(
      `${'a'.repeat(29)}…, 8주간의 기록`,
    )
  })

  it('원맨쇼는 주연과 나머지 인원을 쓴다', () => {
    expect(contentOf('ONE_MAN_SHOW')).toMatchObject({
      lines: ['주연 1명', '나머지 3명'],
      detail: '커밋 2,000회 중 1,200회를 한 사람이 했습니다.',
    })
  })

  it('혼자 한 저장소는 관객이 0명이다', () => {
    expect(contentOf('ONE_MAN_SHOW', { memberCount: 1, cast: [member(2000)] })).toMatchObject({
      lines: ['주연 1명', '관객 0명'],
      detail: '커밋 2,000회를 혼자 했습니다.',
    })
  })

  it('버디 무비는 두 사람의 커밋을 합친다', () => {
    expect(contentOf('BUDDY')).toMatchObject({
      lines: ['주연 2명', '관객 2명'],
      detail: '커밋 2,000회 중 1,900회를 두 사람이 했습니다.',
    })
    expect(contentOf('BUDDY', { memberCount: 2 })).toMatchObject({
      lines: ['주연 2명', '관객 0명'],
      detail: '커밋 2,000회를 두 사람이 나눠 했습니다.',
    })
  })

  it('앙상블은 모두 주연이다', () => {
    expect(contentOf('ENSEMBLE')).toMatchObject({
      lines: ['전원', '주연입니다'],
      detail: '커밋 2,000회를 4명이 거의 똑같이 나눴습니다.',
    })
  })

  it('재난 영화는 마지막 주를 뺀 기간이 평화롭다', () => {
    expect(contentOf('DISASTER', { lastWeekCount: 1560 })).toMatchObject({
      lines: ['평화로운 7주', '지옥의 1주'],
      detail: '커밋 2,000회 중 1,560회가 마지막 주에 몰렸습니다.',
    })
  })

  it('공포 영화는 새벽 커밋을 쓴다', () => {
    expect(contentOf('HORROR', { dawnCount: 1000 })).toMatchObject({
      lines: ['해가 지면', '시작됩니다'],
      detail: '커밋 2,000회 중 1,000회가 새벽 2시에서 5시 사이였습니다.',
    })
  })

  it('열린 결말은 조용한 기간을 뺀 주를 쓴다', () => {
    expect(contentOf('OPEN_ENDING', { activeWeeks: 2 })).toMatchObject({
      lines: ['2주 만에', '촬영 중단'],
      detail: '커밋 2,000회를 남기고 모두 사라졌습니다.',
    })
    expect(contentOf('OPEN_ENDING', { activeWeeks: 2, memberCount: 1 }).detail).toBe(
      '커밋 2,000회를 남기고 사라졌습니다.',
    )
  })

  it('반전 스릴러는 처음 나타나기 전까지 비어 있던 기간을 쓴다', () => {
    const cast = [member(700), member(1220, { role: 'TWIST_LEAD', counts: [0, 0, 0, 20, 1200] })]

    expect(contentOf('TWIST_THRILLER', { cast })).toMatchObject({
      lines: ['범인은', '마지막에 온다'],
      detail: '3주 동안 없던 사람이 1,220회를 커밋했습니다.',
    })
    expect(contentOf('TWIST_THRILLER', { cast, periods: ['3월'] }).detail).toBe(
      '3달 동안 없던 사람이 1,220회를 커밋했습니다.',
    )
  })

  it('옴니버스는 나눠 한 인원을 쓴다', () => {
    expect(contentOf('OMNIBUS')).toMatchObject({
      lines: ['주인공이', '자꾸 바뀝니다'],
      detail: '커밋 2,000회를 4명이 나눠 했습니다.',
    })
  })
})

describe('titleWidth', () => {
  it('더 긴 줄의 폭을 쓴다', () => {
    expect(titleWidth(['주연 1명', '나머지 3명'])).toBeCloseTo(4.23)
    expect(titleWidth(['주연 1명', '나머지 206명'])).toBeCloseTo(5.37)
  })
})
