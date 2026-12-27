import type { CreditsTarget } from '../api/types.ts'

export const SCREENS = ['title', 'credits', 'share', 'twist', 'report', 'receipt'] as const

export type Screen = (typeof SCREENS)[number]

export type Route = { name: 'home' } | { name: 'result'; target: CreditsTarget; screen: Screen }

export const HOME_PATH = '#/'

// 샘플도 조직과 같은 주소로 조회한다
export const SAMPLE: CreditsTarget = { owner: 'sample', repository: null }

// 주소는 #/화면/조직 또는 #/화면/조직/저장소 모양이다. 어느 정적 호스팅에서도 새로고침이 된다
// 저장소 이름이 화면 이름과 같아도 헷갈리지 않게 화면을 앞에 둔다
export function parseRoute(hash: string): Route {
  const [name, owner = '', repository = ''] = hash.replace(/^#?\/?/, '').split('/').map(decode)
  const screen = SCREENS.find((known) => known === name)
  if (!screen || !owner) {
    return { name: 'home' }
  }
  return { name: 'result', target: { owner, repository: repository || null }, screen }
}

export function resultPath({ owner, repository }: CreditsTarget, screen: Screen = 'title'): string {
  const parts = repository === null ? [screen, owner] : [screen, owner, repository]
  return `#/${parts.map(encodeURIComponent).join('/')}`
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return ''
  }
}
