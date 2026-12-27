import { CreditsApiError, fetchCredits, type CreditsErrorCode } from './client.ts'
import type { Credits, CreditsTarget } from './types.ts'

export type CreditsResult =
  | { status: 'success'; credits: Credits }
  | { status: 'error'; code: CreditsErrorCode }

const KEEP_MS = 5 * 60 * 1000

const results = new Map<string, { result: CreditsResult; loadedAt: number }>()
const pending = new Map<string, Promise<CreditsResult>>()

// GitHub 이름은 대소문자를 구분하지 않는다
export function creditsKey({ owner, repository }: CreditsTarget): string {
  return `${owner}/${repository ?? ''}`.toLowerCase()
}

// 이미 받아 둔 결과를 기다리지 않고 꺼낸다
export function peekCredits(target: CreditsTarget): CreditsResult | null {
  const saved = results.get(creditsKey(target))
  return saved && Date.now() - saved.loadedAt < KEEP_MS ? saved.result : null
}

// 같은 곳을 동시에 여러 번 불러도 요청은 한 번만 보낸다. 실패한 결과는 다시 조회한다
export function loadCredits(target: CreditsTarget): Promise<CreditsResult> {
  const saved = peekCredits(target)
  if (saved?.status === 'success') {
    return Promise.resolve(saved)
  }
  const key = creditsKey(target)
  const running = pending.get(key)
  if (running) {
    return running
  }
  const request = requestCredits(target).then((result) => {
    results.set(key, { result, loadedAt: Date.now() })
    pending.delete(key)
    return result
  })
  pending.set(key, request)
  return request
}

async function requestCredits(target: CreditsTarget): Promise<CreditsResult> {
  try {
    return { status: 'success', credits: await fetchCredits(target) }
  } catch (error) {
    return { status: 'error', code: error instanceof CreditsApiError ? error.code : 'UNAVAILABLE' }
  }
}
