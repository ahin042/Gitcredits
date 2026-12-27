import { describe, expect, it } from 'vitest'
import type { CastMember, Credits, Genre, Role } from '../../api/types.ts'
import { receiptContent } from './receiptContent.ts'
import { receiptHeight } from './receiptImage.ts'

const castOf = (...roles: Role[]) =>
  roles.map((role, index) => ({ name: `팀원 ${index + 1}`, role, count: 1510 - index, share: 70.56 }) as CastMember)

function contentOf(rest: Partial<Credits> = {}) {
  return receiptContent({
    owner: 'sample-team',
    repository: null,
    genre: 'ONE_MAN_SHOW',
    weeks: 8,
    activeWeeks: 2,
    total: 2140,
    memberCount: 4,
    limited: false,
    cast: castOf('LEAD', 'SUPPORTING', 'SPECIAL', 'EXTRA'),
    others: null,
    busiestDay: { date: '2026-11-05', count: 64 },
    twists: [{ value: 55.56 }],
    ...rest,
  } as Credits)
}

describe('receiptContent', () => {
  it('팀원마다 역할과 커밋 수를 한 줄씩 쓴다', () => {
    const { summary, rows, total, genre } = contentOf()

    expect(summary).toBe('sample-team, 8주')
    expect(rows[0]).toEqual({ role: '주연', name: '팀원 1', count: '1,510회' })
    expect(rows).toHaveLength(4)
    expect(total).toBe('2,140회')
    expect(genre).toBe('장르: 원맨쇼')
  })

  it('저장소 하나만 보면 저장소 이름을 쓰고 길면 줄인다', () => {
    expect(contentOf({ repository: 'movie-reservation-service-backend' }).summary).toBe(
      'movie-reservation-service-b…, 8주',
    )
  })

  it('8명이 넘으면 나머지를 한 줄로 묶는다', () => {
    const { rows } = contentOf({ others: { members: 3, count: 12, share: 0.5 } })

    expect(rows.at(-1)).toEqual({ role: '', name: '외 3명', count: '12회' })
  })

  it.each<[Genre, { label: string; value: string } | undefined]>([
    ['ONE_MAN_SHOW', { label: '독박 할증', value: '+70.6%' }],
    ['BUDDY', { label: '2인 세트 할증', value: '+55.6%' }],
    ['ENSEMBLE', { label: '더치페이 오차', value: '55.6%p' }],
    ['DISASTER', { label: '마감 임박 할증', value: '+55.6%' }],
    ['HORROR', { label: '심야 할증', value: '+55.6%' }],
    ['OPEN_ENDING', { label: '조기 폐업', value: '2주 만에' }],
    ['TWIST_THRILLER', { label: '막판 추가 주문', value: '+55.6%' }],
    ['OMNIBUS', undefined],
  ])('%s의 할증을 하루 최다 주문 위에 쓴다', (genre, fee) => {
    const busiest = { label: '하루 최다 주문', value: '64회' }

    expect(contentOf({ genre }).fees).toEqual(fee ? [fee, busiest] : [busiest])
  })

  it('엑스트라가 있으면 몇 명인지 알린다', () => {
    expect(contentOf().notes[0]).toBe('엑스트라 1명은 서비스로 드렸습니다.')
    expect(contentOf({ cast: castOf('LEAD', 'SUPPORTING') }).notes).toEqual([
      '단순 변심에 의한 팀원 교환은 불가합니다.',
    ])
  })

  it('혼자 했으면 교환할 사람이 없다고 쓴다', () => {
    expect(contentOf({ memberCount: 1, cast: castOf('LEAD') }).notes).toEqual(['교환할 팀원이 없습니다.'])
  })

  it('10,000개만 셌으면 알린다', () => {
    expect(contentOf({ limited: true }).notes[0]).toBe('최근 10,000개만 셌습니다.')
  })
})

describe('receiptHeight', () => {
  const eight = castOf(...Array<Role>(8).fill('SUPPORTING'))

  it('8명이면 시안과 같은 높이다', () => {
    expect(receiptHeight(contentOf({ cast: eight }))).toBe(720)
  })

  it('가장 긴 영수증도 이미지 높이 800 안에 들어간다', () => {
    const others = { members: 3, count: 12, share: 0.5 }

    expect(receiptHeight(contentOf({ cast: eight, others, limited: true }))).toBeLessThan(800)
  })
})
