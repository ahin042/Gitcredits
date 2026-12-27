import { describe, expect, it } from 'vitest'
import { parseRoute } from './route.ts'
import { markNext, takeNext, transitionOf } from './transition.ts'

const home = parseRoute('#/')
const title = parseRoute('#/title/sample-team')
const credits = parseRoute('#/credits/sample-team')
const twist = parseRoute('#/twist/sample-team')
const secondTwist = parseRoute('#/twist/sample-team?card=2')

describe('transitionOf', () => {
  it('상영할 때와 다음 버튼은 옆으로 민다', () => {
    expect(transitionOf(home, title, false)).toBe('push')
    expect(transitionOf(title, credits, true)).toBe('push')
    expect(transitionOf(twist, secondTwist, true)).toBe('push')
  })

  it('탭과 뒤로 가기, 첫 화면으로 돌아갈 때는 겹치며 바꾼다', () => {
    expect(transitionOf(title, credits, false)).toBe('dissolve')
    expect(transitionOf(secondTwist, twist, false)).toBe('dissolve')
    expect(transitionOf(credits, home, false)).toBe('dissolve')
  })

  it('영수증 색이나 이름 가리기만 바꾸면 화면을 넘기지 않는다', () => {
    const receipt = parseRoute('#/receipt/sample-team')
    const changed = parseRoute('#/receipt/sample-team?names=hidden&paper=black')

    expect(transitionOf(receipt, changed, false)).toBeNull()
  })
})

describe('takeNext', () => {
  it('적어 둔 다음 화면은 한 번만 쓴다', () => {
    markNext('#/credits/sample-team')

    expect(takeNext()).toBe('#/credits/sample-team')
    expect(takeNext()).toBeNull()
  })
})
