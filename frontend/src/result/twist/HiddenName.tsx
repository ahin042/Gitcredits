import { useState } from 'react'
import './HiddenName.css'

// 누르기 전에는 이름이 화면 어디에도 없다
export function HiddenName({ name }: { name: string }) {
  const [shown, setShown] = useState(false)
  return (
    <span aria-live="polite">
      {shown ? (
        name
      ) : (
        <button type="button" className="hidden-name" onClick={() => setShown(true)}>
          누구일까요?
        </button>
      )}
    </span>
  )
}
