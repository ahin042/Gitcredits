import { describe, expect, it } from 'vitest'
import { parseRoute, resultPath, SAMPLE, SCREENS } from './route.ts'

describe('parseRoute', () => {
  it.each(['', '#', '#/', '#/title', '#/title/', '#/unknown/sample-team', '#/title/%E0%A4%A'])(
    '조직이나 화면을 알 수 없는 주소 "%s"는 첫 화면이다',
    (hash) => {
      expect(parseRoute(hash)).toEqual({ name: 'home' })
    },
  )

  it.each(['#/share/sample-team', '#/share/sample-team/'])('"%s"는 조직 전체를 본다', (hash) => {
    expect(parseRoute(hash)).toEqual({
      name: 'result',
      target: { owner: 'sample-team', repository: null },
      screen: 'share',
    })
  })

  it('저장소 이름이 화면 이름과 같아도 구분한다', () => {
    expect(parseRoute('#/twist/sample-team/report')).toEqual({
      name: 'result',
      target: { owner: 'sample-team', repository: 'report' },
      screen: 'twist',
    })
  })
})

describe('resultPath', () => {
  it('화면을 정하지 않으면 타이틀로 간다', () => {
    expect(resultPath(SAMPLE)).toBe('#/title/sample')
    expect(resultPath({ owner: 'sample-team', repository: 'movie-web' })).toBe('#/title/sample-team/movie-web')
  })

  it.each(SCREENS)('%s 화면 주소를 다시 읽으면 같은 값이 나온다', (screen) => {
    const target = { owner: 'sample-team', repository: 'a/b c' }

    expect(parseRoute(resultPath(target, screen))).toEqual({ name: 'result', target, screen })
  })
})
