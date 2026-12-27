import { useState } from 'react'
import type { Paper, ReceiptContent } from './receiptContent.ts'
import { drawReceipt } from './receiptImage.ts'

type SaveStatus = 'idle' | 'saving' | 'failed'

export function useSaveImage(content: ReceiptContent, paper: Paper, fileName: string) {
  const [status, setStatus] = useState<SaveStatus>('idle')

  async function save() {
    setStatus('saving')
    try {
      download(await drawReceipt(content, paper), fileName)
      setStatus('idle')
    } catch {
      setStatus('failed')
    }
  }

  return { status, save }
}

function download(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // 바로 지우면 저장이 끊기는 브라우저가 있다
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
