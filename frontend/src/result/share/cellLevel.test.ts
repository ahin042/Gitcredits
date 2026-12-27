import { describe, expect, it } from 'vitest'
import { cellLevel, LEGEND } from './cellLevel.ts'

describe('cellLevel', () => {
  it.each([
    [0, 0],
    [1, 1],
    [9, 1],
    [10, 2],
    [49, 2],
    [50, 3],
    [3000, 3],
  ])('%i회는 %i단계다', (commits, level) => {
    expect(cellLevel(commits)).toBe(level)
  })

  it('범례는 기준값과 같은 숫자를 쓴다', () => {
    expect(LEGEND.map(({ label }) => label)).toEqual(['1~9회', '10~49회', '50회 이상'])
  })
})
