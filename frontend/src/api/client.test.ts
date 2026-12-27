import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchCredits } from './client.ts'

function respond(body: string, status: number) {
  const fetchMock = vi.fn(async () => new Response(body, { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const team = { owner: 'sample-team', repository: null }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchCredits', () => {
  it('조직만 있으면 조직 주소로 조회한다', async () => {
    const fetchMock = respond('{"total":3}', 200)

    await expect(fetchCredits(team)).resolves.toEqual({ total: 3 })
    expect(fetchMock).toHaveBeenCalledWith('/api/credits/sample-team')
  })

  it('저장소 이름을 주소에 안전하게 넣는다', async () => {
    const fetchMock = respond('{}', 200)

    await fetchCredits({ owner: 'sample-team', repository: 'a/b?c' })

    expect(fetchMock).toHaveBeenCalledWith('/api/credits/sample-team/a%2Fb%3Fc')
  })

  it.each([
    [400, 'INVALID_TARGET'],
    [400, 'PERSONAL_ACCOUNT'],
    [404, 'NOT_FOUND'],
    [404, 'NO_COMMITS'],
    [429, 'RATE_LIMITED'],
    [503, 'NOT_AUTHORIZED'],
    [504, 'TIMEOUT'],
    [502, 'UNAVAILABLE'],
  ])('%i 응답의 오류 종류 %s를 전달한다', async (status, code) => {
    respond(JSON.stringify({ code, message: '안내' }), status)

    await expect(fetchCredits(team)).rejects.toMatchObject({ code })
  })

  it('알 수 없는 오류 응답은 조회 불가로 본다', async () => {
    respond('', 502)
    await expect(fetchCredits(team)).rejects.toMatchObject({ code: 'UNAVAILABLE' })

    respond('{"code":"SOMETHING_ELSE"}', 500)
    await expect(fetchCredits(team)).rejects.toMatchObject({ code: 'UNAVAILABLE' })
  })

  it('서버까지 닿기 전에 시간이 지나면 응답 지연으로 본다', async () => {
    respond('Gateway Timeout', 504)

    await expect(fetchCredits(team)).rejects.toMatchObject({ code: 'TIMEOUT' })
  })
})
