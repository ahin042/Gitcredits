import { describe, expect, it } from 'vitest'
import { count, monthDay, percent, shorten } from './format.ts'

describe('format', () => {
  it('커밋 수는 세 자리마다 쉼표를 찍는다', () => {
    expect(count(0)).toBe('0')
    expect(count(3000)).toBe('3,000')
  })

  it('퍼센트는 소수 첫째 자리까지 쓴다', () => {
    expect(percent(70.56)).toBe('70.6%')
    expect(percent(5)).toBe('5.0%')
  })

  it('0과 100은 소수 없이 쓴다', () => {
    expect(percent(0)).toBe('0%')
    expect(percent(100)).toBe('100%')
  })

  it('커밋이 있으면 0%로, 전부가 아니면 100%로 보이지 않는다', () => {
    expect(percent((100 * 1) / 3000)).toBe('0.03%')
    expect(percent(0.05)).toBe('0.1%')
    expect(percent((100 * 2999) / 3000)).toBe('99.9%')
  })

  it('날짜는 월과 일만 쓴다', () => {
    expect(monthDay('2026-07-09')).toBe('7월 9일')
  })

  it('긴 이름은 뒤를 줄인다', () => {
    expect(shorten('movie-server', 12)).toBe('movie-server')
    expect(shorten('movie-server', 11)).toBe('movie-serv…')
    expect(shorten('🎬🎬🎬🎬', 3)).toBe('🎬🎬…')
  })
})
