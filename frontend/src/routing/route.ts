import type { CreditsTarget } from '../api/types.ts'

export const SCREENS = ['title', 'credits', 'share', 'twist', 'report', 'receipt'] as const

export type Screen = (typeof SCREENS)[number]

export type Route = { name: 'home' } | { name: 'result'; target: CreditsTarget; screen: Screen; card: number }

export const HOME_PATH = '#/'

// 샘플도 조직과 같은 주소로 조회한다
export const SAMPLE: CreditsTarget = { owner: 'sample', repository: null }

// 주소는 #/화면/조직 또는 #/화면/조직/저장소 모양이다. 어느 정적 호스팅에서도 새로고침이 된다
// 저장소 이름이 화면 이름과 같아도 헷갈리지 않게 화면을 앞에 둔다
// 반전이 여러 장이면 뒤에 ?card=2를 붙인다. 1장이면 붙이지 않는다
export function parseRoute(hash: string): Route {
  const [path, query] = hash.split('?')
  const [name, owner = '', repository = ''] = path.replace(/^#?\/?/, '').split('/').map(decode)
  const screen = SCREENS.find((known) => known === name)
  if (!screen || !owner) {
    return { name: 'home' }
  }
  const card = Number(new URLSearchParams(query).get('card'))
  return {
    name: 'result',
    target: { owner, repository: repository || null },
    screen,
    card: Number.isInteger(card) && card > 0 ? card : 1,
  }
}

export function resultPath({ owner, repository }: CreditsTarget, screen: Screen = 'title', card = 1): string {
  const parts = repository === null ? [screen, owner] : [screen, owner, repository]
  return `#/${parts.map(encodeURIComponent).join('/')}${card > 1 ? `?card=${card}` : ''}`
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return ''
  }
}
