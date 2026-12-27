import type { CreditsTarget } from '../api/types.ts'

// 영문, 숫자, 하이픈으로 최대 39자이고 하이픈으로 시작할 수 없다
const OWNER = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/
// 영문, 숫자와 . _ - 로 최대 100자이고 점만으로는 만들 수 없다
const REPOSITORY = /^(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/

const GITHUB = /^(?:https?:\/\/|(?:ssh:\/\/)?git@)?(?:www\.)?github\.com(?:[/:]|$)/i

// 주소나 "조직", "조직/저장소"에서 이름만 꺼낸다. 알아볼 수 없으면 null을 돌려준다
export function parseRepositoryInput(input: string): CreditsTarget | null {
  const parts = input
    .trim()
    .replace(/[?#].*$/, '')
    .replace(GITHUB, '')
    .split('/')
    .filter((part) => part !== '')
  // 조직의 저장소 목록 주소는 github.com/orgs/조직/repositories 모양이다
  const [owner = '', repository] = parts[0] === 'orgs' ? parts.slice(1, 2) : parts
  if (!OWNER.test(owner)) {
    return null
  }
  if (repository === undefined) {
    return { owner, repository: null }
  }
  const name = repository.replace(/\.git$/, '')
  return REPOSITORY.test(name) ? { owner, repository: name } : null
}
