import type { Credits, CreditsTarget } from './types.ts'

const ERROR_CODES = [
  'INVALID_TARGET',
  'PERSONAL_ACCOUNT',
  'NOT_FOUND',
  'NO_COMMITS',
  'RATE_LIMITED',
  'NOT_AUTHORIZED',
  'TIMEOUT',
  'UNAVAILABLE',
] as const

export type CreditsErrorCode = (typeof ERROR_CODES)[number]

export class CreditsApiError extends Error {
  readonly code: CreditsErrorCode

  constructor(code: CreditsErrorCode) {
    super(code)
    this.name = 'CreditsApiError'
    this.code = code
  }
}

export async function fetchCredits({ owner, repository }: CreditsTarget): Promise<Credits> {
  const path = [owner, repository].filter((part) => part !== null).map(encodeURIComponent).join('/')
  const response = await fetch(`/api/credits/${path}`)
  if (!response.ok) {
    throw new CreditsApiError(await readErrorCode(response))
  }
  return (await response.json()) as Credits
}

// 서버가 꺼져 있거나 중간에서 끊기면 본문이 JSON이 아닐 수 있다
async function readErrorCode(response: Response): Promise<CreditsErrorCode> {
  const body: unknown = await response.json().catch(() => null)
  const code = body !== null && typeof body === 'object' && 'code' in body ? body.code : null
  return ERROR_CODES.find((known) => known === code) ?? (response.status === 504 ? 'TIMEOUT' : 'UNAVAILABLE')
}
