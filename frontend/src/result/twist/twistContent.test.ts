import { describe, expect, it } from 'vitest'
import type { Credits, RepositoryBar, Twist, TwistType } from '../../api/types.ts'
import { twistContent } from './twistContent.ts'

const CREDITS = {
  total: 2000,
  weeks: 8,
  activeWeeks: 2,
  cast: [{ name: '정솔' }, { name: '이바다' }],
} as Credits

const bars = (counts: number[], unit = '주') =>
  counts.map((count, index) => ({ label: `${index + 1}${unit}`, count, highlighted: count > 0 }))

const repository = (name: string, total: number, count: number, members: number): RepositoryBar => ({
  name,
  total,
  count,
  members,
  share: (100 * count) / total,
})

function contentOf(type: TwistType, value: number, rest: Partial<Twist> = {}) {
  return twistContent({ type, value, member: null, day: null, bars: [], repositories: [], ...rest }, CREDITS)
}

describe('twistContent', () => {
  it('버디 무비는 두 사람의 이름을 쓴다', () => {
    expect(contentOf('TWO_DID_ALL', 90)).toEqual({
      lines: ['둘이서', '다 했습니다'],
      value: '90%',
      hiddenName: null,
      details: ['정솔과 이바다의 분량을 합친 값입니다.'],
    })
  })

  it('앙상블은 차이를 커밋 수로도 쓴다', () => {
    expect(contentOf('SMALL_GAP', 1.5)).toMatchObject({
      lines: ['1등과 꼴등의 차이가', '이것뿐입니다'],
      value: '1.5%p',
      details: ['커밋 수로는 딱 30회 차이입니다.'],
    })
    expect(contentOf('SMALL_GAP', 0)).toMatchObject({ value: '0%p', details: ['커밋 수까지 똑같습니다.'] })
  })

  it('재난 영화는 마지막 주가 몇 주차인지 쓴다', () => {
    expect(contentOf('LAST_WEEK', 78, { bars: bars([1, 2, 3]) })).toMatchObject({
      lines: ['마감이 오자', '모두 깨어났습니다'],
      value: '78%',
      details: ['3주차 한 주에 올라온 커밋의 비율입니다.'],
    })
  })

  it('공포 영화는 새벽 분량을 쓴다', () => {
    expect(contentOf('DAWN', 55.56)).toMatchObject({ lines: ['다들 언제', '자는 걸까요'], value: '55.6%' })
  })

  it('열린 결말은 조용한 주를 쓴다', () => {
    expect(contentOf('SILENCE', 0)).toMatchObject({
      lines: ['그 뒤로', '아무도 없습니다'],
      value: '0회',
      details: ['마지막 6주 동안 올라온 커밋입니다.'],
    })
  })

  it('반전 스릴러는 나타난 때를 쓴다', () => {
    const latecomer = (counts: number[], unit?: string) =>
      contentOf('LATECOMER', 61, { member: '정솔', bars: bars(counts, unit) })

    expect(latecomer([0, 0, 5])).toMatchObject({
      lines: ['마지막에 나타나', '다 해결했습니다'],
      value: '61%',
      details: ['정솔이 3주차에만 올린 분량입니다.'],
    })
    expect(latecomer([0, 2, 5]).details).toEqual(['정솔이 2주차부터 올린 분량입니다.'])
    expect(latecomer([0, 0, 5], '월').details).toEqual(['정솔이 3월에만 올린 분량입니다.'])
  })

  it('하루에 몰린 커밋은 날짜와 전체에서 차지하는 분량을 쓴다', () => {
    const day = { day: '2026-11-05' }

    expect(contentOf('ONE_DAY', 1240, day)).toMatchObject({
      lines: ['이 많은 걸', '하루에 찍었습니다'],
      value: '1,240회',
      details: ['11월 5일 하루에 올라온 커밋입니다. 전체의 62%입니다.'],
    })
    expect(contentOf('BUSIEST_DAY', 30, day)).toMatchObject({ lines: ['가장', '바빴던 하루'], value: '30회' })
  })

  it('혼자 찍은 저장소와 반대인 저장소를 함께 쓴다', () => {
    const repositories = [
      repository('movie-server', 366, 299, 3),
      repository('movie-app', 195, 195, 1),
      repository('movie-web', 140, 8, 5),
    ]

    expect(contentOf('SOLO_REPOSITORY', 100, { member: '정솔', repositories })).toMatchObject({
      lines: ['movie-app은', '혼자 찍었습니다'],
      value: '100%',
      details: [
        '커밋 195회가 모두 정솔입니다.',
        'movie-web은 반대로 다른 팀원 4명이 140회 중 132회를 했습니다.',
      ],
    })
  })

  it('반대인 저장소가 없으면 한 문장만 쓴다', () => {
    const repositories = [repository('movie-server', 100, 96, 2), repository('movie-app', 50, 25, 2)]

    expect(contentOf('SOLO_REPOSITORY', 96, { member: '정솔', repositories }).details).toEqual([
      '커밋 100회 중 96회가 정솔입니다.',
    ])
  })

  it('주인공이 커밋하지 않은 저장소는 모두 다른 팀원으로 센다', () => {
    const repositories = [repository('movie-server', 100, 100, 1), repository('movie-api', 50, 0, 2)]

    expect(contentOf('SOLO_REPOSITORY', 100, { member: '정솔', repositories }).details[1]).toBe(
      'movie-api는 반대로 다른 팀원 2명이 50회 중 50회를 했습니다.',
    )
  })

  it('이름만 올린 사람은 문장에 이름을 쓰지 않는다', () => {
    const content = contentOf('LAST_NAME', 0.93, { member: '한별', bars: bars([0, 0, 0, 2]) })

    expect(content).toEqual({
      lines: ['엔딩 직전에', '이름만 올렸습니다'],
      value: '0.9%',
      hiddenName: '한별',
      details: ['의 분량입니다. 4주 중 1주, 커밋 2회.'],
    })
  })
})
