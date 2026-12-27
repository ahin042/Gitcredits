import { describe, expect, it } from 'vitest'
import { parseRoute, resultPath, SAMPLE, SCREENS } from './route.ts'

const view = { card: 1, hidden: false, me: null, paper: 'white' }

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
      view,
    })
  })

  it('저장소 이름이 화면 이름과 같아도 구분한다', () => {
    expect(parseRoute('#/twist/sample-team/report')).toEqual({
      name: 'result',
      target: { owner: 'sample-team', repository: 'report' },
      screen: 'twist',
      view,
    })
  })

  it('반전은 몇 번째 장인지 읽는다', () => {
    expect(parseRoute('#/twist/sample-team?card=2')).toEqual({
      name: 'result',
      target: { owner: 'sample-team', repository: null },
      screen: 'twist',
      view: { ...view, card: 2 },
    })
  })

  it.each(['?', '?card=', '?card=0', '?card=-1', '?card=1.5', '?card=two'])('잘못된 장 "%s"는 첫 장이다', (query) => {
    expect(parseRoute(`#/twist/sample-team${query}`)).toMatchObject({ view: { card: 1 } })
  })

  it('이름을 가렸는지와 영수증 색을 읽는다', () => {
    expect(parseRoute('#/receipt/sample-team?names=hidden&paper=black')).toMatchObject({
      view: { card: 1, hidden: true, paper: 'black' },
    })
  })

  it('이름을 가렸을 때만 내 이름을 읽는다', () => {
    expect(parseRoute('#/receipt/sample-team?names=hidden&me=kimharu01')).toMatchObject({
      view: { hidden: true, me: 'kimharu01' },
    })
    expect(parseRoute('#/receipt/sample-team?me=kimharu01')).toMatchObject({ view })
    expect(parseRoute('#/receipt/sample-team?names=hidden&me=')).toMatchObject({ view: { hidden: true, me: null } })
  })

  it.each(['?names=', '?names=shown', '?paper=red'])('모르는 값 "%s"는 기본값으로 본다', (query) => {
    expect(parseRoute(`#/receipt/sample-team${query}`)).toMatchObject({ view })
  })
})

describe('resultPath', () => {
  it('화면을 정하지 않으면 타이틀로 간다', () => {
    expect(resultPath(SAMPLE)).toBe('#/title/sample')
    expect(resultPath({ owner: 'sample-team', repository: 'movie-web' })).toBe('#/title/sample-team/movie-web')
  })

  it.each(SCREENS)('%s 화면 주소를 다시 읽으면 같은 값이 나온다', (screen) => {
    const target = { owner: 'sample-team', repository: 'a/b c' }

    expect(parseRoute(resultPath(target, screen))).toEqual({ name: 'result', target, screen, view })
  })

  it('두 번째 장부터 주소에 넣는다', () => {
    const target = { owner: 'sample-team', repository: 'a?card=3' }

    expect(resultPath(SAMPLE, 'twist', { card: 1 })).toBe('#/twist/sample')
    expect(resultPath(SAMPLE, 'twist', { card: 2 })).toBe('#/twist/sample?card=2')
    expect(parseRoute(resultPath(target, 'twist', { card: 2 }))).toEqual({
      name: 'result',
      target,
      screen: 'twist',
      view: { ...view, card: 2 },
    })
  })

  it('이름을 가린 주소를 다시 읽어도 가려져 있다', () => {
    const changed = { card: 2, hidden: true, me: null, paper: 'black' } as const

    expect(resultPath(SAMPLE, 'report', { hidden: true })).toBe('#/report/sample?names=hidden')
    expect(parseRoute(resultPath(SAMPLE, 'receipt', changed))).toMatchObject({ view: changed })
  })

  it('가리지 않으면 내 이름을 주소에 넣지 않는다', () => {
    const me = '김하루 & 이바다'

    expect(parseRoute(resultPath(SAMPLE, 'receipt', { hidden: true, me }))).toMatchObject({ view: { hidden: true, me } })
    expect(resultPath(SAMPLE, 'receipt', { hidden: false, me })).toBe('#/receipt/sample')
  })
})
