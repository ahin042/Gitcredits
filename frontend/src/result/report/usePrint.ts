import { useEffect } from 'react'

// 브라우저 인쇄 창을 연다. 저장할 PDF의 파일 이름이 title이 되도록 인쇄하는 동안만 문서 제목을 바꾼다
export function usePrint(title: string): () => void {
  useEffect(() => {
    const original = document.title
    const rename = () => {
      document.title = title
    }
    const restore = () => {
      document.title = original
    }
    window.addEventListener('beforeprint', rename)
    window.addEventListener('afterprint', restore)
    return () => {
      window.removeEventListener('beforeprint', rename)
      window.removeEventListener('afterprint', restore)
      restore()
    }
  }, [title])

  return () => window.print()
}
