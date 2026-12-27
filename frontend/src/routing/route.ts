import type { CreditsTarget } from '../api/types.ts'
import type { Paper } from '../result/receipt/receiptContent.ts'

export const SCREENS = ['title', 'credits', 'share', 'twist', 'report', 'receipt'] as const

export type Screen = (typeof SCREENS)[number]

// 같은 화면에서 달라지는 모습. 모두 주소에 넣어 링크로 열어도 똑같이 보이게 한다
export interface ResultView {
  // 여러 장인 반전에서 몇 번째 장인지. 1부터 센다
  card: number
  // 팀원 이름을 가렸는지
  hidden: boolean
  // 이름을 가려도 보여줄 내 이름. 가리지 않았거나 고르지 않았으면 null이다
  me: string | null
  // 영수증 종이 색
  paper: Paper
}

export type Route = { name: 'home' } | { name: 'result'; target: CreditsTarget; screen: Screen; view: ResultView }

export const HOME_PATH = '#/'

// 샘플도 조직과 같은 주소로 조회한다
export const SAMPLE: CreditsTarget = { owner: 'sample', repository: null }

// 주소는 #/화면/조직 또는 #/화면/조직/저장소 모양이다. 어느 정적 호스팅에서도 새로고침이 된다
// 저장소 이름이 화면 이름과 같아도 헷갈리지 않게 화면을 앞에 둔다
// 뒤에는 기본값과 다른 것만 ?card=2&names=hidden&me=이름&paper=black처럼 붙인다
export function parseRoute(hash: string): Route {
  const [path, query] = hash.split('?')
  const [name, owner = '', repository = ''] = path.replace(/^#?\/?/, '').split('/').map(decode)
  const screen = SCREENS.find((known) => known === name)
  if (!screen || !owner) {
    return { name: 'home' }
  }
  const params = new URLSearchParams(query)
  const card = Number(params.get('card'))
  const hidden = params.get('names') === 'hidden'
  return {
    name: 'result',
    target: { owner, repository: repository || null },
    screen,
    view: {
      card: Number.isInteger(card) && card > 0 ? card : 1,
      hidden,
      me: (hidden && params.get('me')) || null,
      paper: params.get('paper') === 'black' ? 'black' : 'white',
    },
  }
}

export function resultPath(
  { owner, repository }: CreditsTarget,
  screen: Screen = 'title',
  { card = 1, hidden = false, me = null, paper = 'white' }: Partial<ResultView> = {},
): string {
  const parts = repository === null ? [screen, owner] : [screen, owner, repository]
  const params = new URLSearchParams({
    ...(card > 1 && { card: String(card) }),
    ...(hidden && { names: 'hidden' }),
    ...(hidden && me !== null && { me }),
    ...(paper === 'black' && { paper }),
  })
  const query = params.size > 0 ? `?${params}` : ''
  return `#/${parts.map(encodeURIComponent).join('/')}${query}`
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return ''
  }
}
