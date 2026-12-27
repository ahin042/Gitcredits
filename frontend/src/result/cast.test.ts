import { describe, expect, it } from 'vitest'
import type { CastMember, Credits, RepositoryCount } from '../api/types.ts'
import { castDetail } from './cast.ts'

const repositories = (...names: string[]): RepositoryCount[] =>
  names.map((name, index) => ({ name, count: 1000 - index }))

function detailOf(own: RepositoryCount[], all: RepositoryCount[]) {
  const member = { count: 1200, share: 70.56, repositories: own } as CastMember
  return castDetail(member, { repositories: all } as Credits)
}

describe('castDetail', () => {
  it('저장소가 하나뿐이면 전체에서 차지하는 분량을 쓴다', () => {
    const only = repositories('movie-web')

    expect(detailOf(only, only)).toBe('커밋 1,200회, 전체의 70.6%')
  })

  it('한 저장소에만 커밋했으면 저장소 이름만 쓴다', () => {
    expect(detailOf(repositories('movie-web'), repositories('movie-web', 'movie-app'))).toBe(
      '커밋 1,200회, movie-web',
    )
  })

  it('여러 저장소는 커밋 수와 함께 3곳까지 쓰고 나머지는 묶는다', () => {
    const three = repositories('movie-web', 'movie-app', 'movie-server')
    const five = [...three, ...repositories('movie-docs', 'movie-design')]

    expect(detailOf(three, five)).toBe('커밋 1,200회, movie-web 1,000, movie-app 999, movie-server 998')
    expect(detailOf(five, five)).toBe('커밋 1,200회, movie-web 1,000, movie-app 999, movie-server 998 외 2곳')
  })

  it('긴 저장소 이름은 뒤를 줄인다', () => {
    const long = 'movie-reservation-service-backend'

    expect(detailOf(repositories(long), repositories(long, 'movie-web'))).toBe(
      '커밋 1,200회, movie-reservation-s…',
    )
  })
})
