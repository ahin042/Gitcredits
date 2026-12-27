import { useState } from 'react'

type CopyStatus = 'idle' | 'copied' | 'failed'

export const COPY_LABELS: Record<CopyStatus, string> = {
  idle: '링크 복사',
  copied: '복사했습니다',
  failed: '복사 실패',
}

// path는 #/로 시작하는 화면 주소다. 주소가 바뀌면 복사하기 전 상태로 돌아간다
export function useCopyLink(path: string) {
  const [last, setLast] = useState<{ path: string; status: CopyStatus } | null>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.href).href)
      setLast({ path, status: 'copied' })
    } catch {
      // 권한이 없거나 https가 아니면 클립보드를 쓸 수 없다
      setLast({ path, status: 'failed' })
    }
  }

  const status: CopyStatus = last?.path === path ? last.status : 'idle'
  return { status, copy }
}
