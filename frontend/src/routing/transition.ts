import { flushSync } from 'react-dom'
import type { Route } from './route.ts'

type Transition = 'push' | 'dissolve'

let nextPath: string | null = null

// 다음 화면 버튼은 탭과 주소가 같아, 누른 순간 어디로 가는지 적어 둔다
export function markNext(path: string) {
  nextPath = path
}

export function takeNext(): string | null {
  const path = nextPath
  nextPath = null
  return path
}

// 상영하기와 다음 버튼은 옆으로 밀고, 탭과 뒤로 가기는 겹치며 바꾼다
// 영수증 색을 바꾸거나 이름을 가릴 때처럼 같은 장에 그대로 있으면 null이다
export function transitionOf(from: Route, to: Route, byNext: boolean): Transition | null {
  if (from.name === 'result' && to.name === 'result' && from.screen === to.screen && from.view.card === to.view.card) {
    return null
  }
  const opening = from.name === 'home' && to.name === 'result'
  return opening || byNext ? 'push' : 'dissolve'
}

export function changeScreen(transition: Transition | null, update: () => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // 전환을 지원하지 않는 브라우저에서는 바로 바꾼다
  if (transition === null || reduced || !('startViewTransition' in document)) {
    update()
    return
  }
  document.documentElement.dataset.transition = transition
  const { ready } = document.startViewTransition(() => flushSync(update))
  // 빠르게 여러 번 옮기면 앞의 전환은 취소되고 화면은 그대로 바뀐다
  ready.catch(() => {})
}
