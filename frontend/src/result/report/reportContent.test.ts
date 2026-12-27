import { describe, expect, it } from 'vitest'
import type { CastMember, Credits, Genre } from '../../api/types.ts'
import { hourName, reportContent, reportNote } from './reportContent.ts'

const lead = (...repositories: [string, number][]) =>
  ({
    role: 'LEAD',
    count: 1000,
    share: 70.56,
    counts: [1],
    repositories: repositories.map(([name, count]) => ({ name, count })),
  }) as CastMember

function contentOf(genre: Genre, rest: Partial<Credits> = {}) {
  return reportContent({
    genre,
    memberCount: 4,
    weeks: 8,
    activeWeeks: 2,
    periods: ['1주', '2주', '3주'],
    lastWeekCount: 1560,
    dawnCount: 1000,
    peakHour: 3,
    busiestDay: { date: '2026-11-05', count: 60 },
    twists: [{ value: 1.5 }],
    cast: [lead(['movie-web', 1000])],
    ...rest,
  } as Credits)
}

const valuesOf = (genre: Genre, rest?: Partial<Credits>) =>
  contentOf(genre, rest).facts.map(({ label, value }) => `${label} ${value}`)

describe('reportContent', () => {
  it('원맨쇼는 주연의 분량을 쓴다', () => {
    expect(contentOf('ONE_MAN_SHOW')).toMatchObject({
      genre: '원맨쇼',
      lines: ['혼자 찍고, 혼자 연기하고,', '혼자 편집했습니다'],
    })
    expect(valuesOf('ONE_MAN_SHOW')).toEqual(['주연 분량 70.6%', '출연진 4명', '촬영 기간 8주'])
  })

  it('여러 저장소를 오간 주연은 저장소 이름을 쓴다', () => {
    const linesOf = (third: number) =>
      contentOf('ONE_MAN_SHOW', {
        cast: [lead(['movie-server', 600], ['movie-app', 300], ['movie-web', third])],
      }).lines

    expect(linesOf(99)).toEqual(['movie-server도, movie-app도 찍고,', 'movie-web에도 잠깐 나왔습니다'])
    expect(linesOf(100)[1]).toBe('movie-web에도 나왔습니다')
  })

  it('버디 무비와 앙상블은 반전과 같은 숫자를 쓴다', () => {
    expect(valuesOf('BUDDY', { twists: [{ value: 90 }] as Credits['twists'] })[0]).toBe('두 주연의 분량 90.0%')
    expect(valuesOf('ENSEMBLE')[0]).toBe('1등과 꼴등 차이 1.5%p')
  })

  it('재난 영화는 마지막 주를 뺀 기간을 쓴다', () => {
    expect(contentOf('DISASTER').lines[0]).toBe('7주 동안 평화로웠고,')
    expect(valuesOf('DISASTER')).toEqual(['마지막 주 커밋 1,560회', '생존자 4명', '평화로웠던 기간 7주'])
  })

  it('공포 영화는 가장 많은 시각을 쓴다', () => {
    expect(valuesOf('HORROR')).toEqual(['새벽 커밋 1,000회', '가장 많은 시각 새벽 3시', '촬영 기간 8주'])
  })

  it('열린 결말은 멈춘 뒤의 기간을 쓴다', () => {
    expect(valuesOf('OPEN_ENDING')).toEqual(['마지막 커밋 2주차', '조용한 기간 6주', '남은 할 일 확인 불가'])
  })

  it('반전 스릴러는 주연이 처음 나온 때를 쓴다', () => {
    const cast = [{ ...lead(), share: 30 }, { ...lead(), role: 'TWIST_LEAD', share: 61, counts: [0, 0, 5] }]

    expect(contentOf('TWIST_THRILLER', { cast } as Partial<Credits>).lines[0]).toBe('2주 동안 안 보이던 사람이')
    expect(valuesOf('TWIST_THRILLER', { cast } as Partial<Credits>)).toEqual([
      '반전 주연 분량 61.0%',
      '등장한 주 3주차',
      '촬영 기간 8주',
    ])
    expect(
      valuesOf('TWIST_THRILLER', { cast, periods: ['3월', '4월', '5월'] } as Partial<Credits>)[1],
    ).toBe('등장한 달 5월')
  })

  it('옴니버스는 가장 바빴던 하루를 쓴다', () => {
    expect(valuesOf('OMNIBUS')[0]).toBe('가장 바빴던 하루 11월 5일, 60회')
  })
})

describe('reportNote', () => {
  const note = '커밋 수만 센 결과입니다. 기획, 디자인, 발표는 들어 있지 않습니다.'

  it('세지 않은 것을 알려준다', () => {
    expect(reportNote({ limited: false } as Credits)).toBe(note)
  })

  it('커밋이 너무 많았으면 최신 것만 셌다고 알려준다', () => {
    expect(reportNote({ limited: true } as Credits)).toBe(`${note} 최근 10,000개만 셌습니다.`)
  })
})

describe('hourName', () => {
  it.each([
    [0, '밤 12시'],
    [5, '새벽 5시'],
    [6, '오전 6시'],
    [12, '낮 12시'],
    [17, '오후 5시'],
    [18, '저녁 6시'],
    [21, '밤 9시'],
    [23, '밤 11시'],
  ])('%i시는 "%s"다', (hour, name) => {
    expect(hourName(hour)).toBe(name)
  })
})
