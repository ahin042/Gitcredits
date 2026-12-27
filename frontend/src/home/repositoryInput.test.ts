import { describe, expect, it } from 'vitest'
import { parseRepositoryInput } from './repositoryInput.ts'

describe('parseRepositoryInput', () => {
  it.each([
    'sample-team',
    ' sample-team ',
    'sample-team/',
    'github.com/sample-team',
    'https://github.com/sample-team',
    'https://www.github.com/sample-team/',
    'https://github.com/sample-team?tab=repositories',
    'https://github.com/orgs/sample-team/repositories',
  ])('"%s"는 조직으로 읽는다', (input) => {
    expect(parseRepositoryInput(input)).toEqual({ owner: 'sample-team', repository: null })
  })

  it.each([
    'sample-team/movie.web',
    'github.com/sample-team/movie.web',
    'HTTPS://GitHub.com/sample-team/movie.web',
    'https://github.com/sample-team/movie.web.git',
    'https://github.com/sample-team/movie.web/tree/main/src',
    'https://github.com/sample-team/movie.web#readme',
    'git@github.com:sample-team/movie.web.git',
  ])('"%s"는 저장소로 읽는다', (input) => {
    expect(parseRepositoryInput(input)).toEqual({ owner: 'sample-team', repository: 'movie.web' })
  })

  it.each([
    '',
    '/',
    'github.com',
    'https://github.com/',
    'https://github.com/orgs',
    'https://gitlab.com/sample-team/movie-web',
    '우리 팀',
    '-sample',
    'a'.repeat(40),
    'sample-team/..',
    'sample-team/.git',
    'sample-team/영화',
    `sample-team/${'a'.repeat(101)}`,
  ])('"%s"는 받지 않는다', (input) => {
    expect(parseRepositoryInput(input)).toBeNull()
  })
})
