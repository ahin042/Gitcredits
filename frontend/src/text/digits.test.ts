import { describe, expect, it } from 'vitest'
import { digitStrip, splitNumber } from './digits.ts'

describe('splitNumber', () => {
  it.each([
    ['151회', '151', '회'],
    ['1,234회', '1,234', '회'],
    ['55.6%', '55.6', '%'],
    ['1.5%p', '1.5', '%p'],
    ['0회', '0', '회'],
  ])('%s를 숫자와 단위로 나눈다', (text, figures, unit) => {
    expect(splitNumber(text)).toEqual({ figures, unit })
  })
})

describe('digitStrip', () => {
  it('0에서 시작해 한 바퀴를 돌고 그 숫자에서 멈춘다', () => {
    expect(digitStrip(3)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3])
  })

  it('0도 한 바퀴를 돈다', () => {
    expect(digitStrip(0)).toHaveLength(11)
    expect(digitStrip(0).at(-1)).toBe(0)
  })
})
