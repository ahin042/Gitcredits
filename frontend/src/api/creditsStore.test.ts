import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn<typeof fetch>()
const found = () => new Response('{"total":3}', { status: 200 })

const team = { owner: 'sample-team', repository: null }
const web = { owner: 'sample-team', repository: 'movie-web' }

// 저장한 결과가 모듈 안에 있어 테스트마다 새로 불러온다
async function freshStore() {
  vi.resetModules()
  return import('./creditsStore.ts')
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('creditsStore', () => {
  it('받아 둔 결과는 기다리지 않고 꺼내며 대소문자를 구분하지 않는다', async () => {
    fetchMock.mockImplementation(async () => found())
    const { loadCredits, peekCredits } = await freshStore()

    expect(peekCredits(web)).toBeNull()
    await loadCredits(web)

    expect(peekCredits({ owner: 'Sample-Team', repository: 'Movie-Web' })).toEqual({
      status: 'success',
      credits: { total: 3 },
    })
  })

  it('조직과 그 조직의 저장소는 따로 저장한다', async () => {
    fetchMock.mockImplementation(async () => found())
    const { loadCredits, peekCredits } = await freshStore()

    await loadCredits(team)

    expect(peekCredits(web)).toBeNull()
  })

  it('같은 곳을 동시에 불러도 요청은 한 번만 보낸다', async () => {
    fetchMock.mockImplementation(async () => found())
    const { loadCredits } = await freshStore()

    await Promise.all([loadCredits(team), loadCredits(team)])
    await loadCredits(team)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('실패한 결과는 다음에 다시 조회한다', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('연결 끊김'))
    fetchMock.mockImplementation(async () => found())
    const { loadCredits, peekCredits } = await freshStore()

    await expect(loadCredits(team)).resolves.toEqual({ status: 'error', code: 'UNAVAILABLE' })
    expect(peekCredits(team)).toEqual({ status: 'error', code: 'UNAVAILABLE' })
    await expect(loadCredits(team)).resolves.toMatchObject({ status: 'success' })
  })

  it('5분이 지난 결과는 쓰지 않는다', async () => {
    vi.useFakeTimers()
    fetchMock.mockImplementation(async () => found())
    const { loadCredits, peekCredits } = await freshStore()

    await loadCredits(team)
    vi.advanceTimersByTime(5 * 60 * 1000 - 1)
    expect(peekCredits(team)).not.toBeNull()

    vi.advanceTimersByTime(1)
    expect(peekCredits(team)).toBeNull()
  })
})
