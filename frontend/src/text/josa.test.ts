import { describe, expect, it } from 'vitest'
import { withJosa } from './josa.ts'

describe('withJosa', () => {
  it('한글은 받침을 본다', () => {
    expect(withJosa('정솔', '이/가')).toBe('정솔이')
    expect(withJosa('이바다', '이/가')).toBe('이바다가')
    expect(withJosa('한별', '과/와')).toBe('한별과')
    expect(withJosa('최마루', '과/와')).toBe('최마루와')
  })

  it('숫자는 읽는 소리를 본다', () => {
    expect(withJosa('팀원 1', '과/와')).toBe('팀원 1과')
    expect(withJosa('팀원 2', '과/와')).toBe('팀원 2와')
  })

  it.each(['movie-app', 'movie-web', 'movie-bot', 'movie_admin', 'movie-mobile'])('%s은', (name) => {
    expect(withJosa(name, '은/는')).toBe(`${name}은`)
  })

  it.each(['movie-server', 'movie-api', 'movie-client', 'movie-link', 'movie-frontend'])('%s는', (name) => {
    expect(withJosa(name, '은/는')).toBe(`${name}는`)
  })

  it('끝에 붙은 기호는 건너뛴다', () => {
    expect(withJosa('영화관…', '은/는')).toBe('영화관…은')
    expect(withJosa('🎬', '은/는')).toBe('🎬는')
  })
})
