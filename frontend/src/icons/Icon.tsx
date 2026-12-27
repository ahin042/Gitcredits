import type { ReactNode } from 'react'
import './Icon.css'

export interface IconProps {
  size?: number
}

interface IconFrameProps extends IconProps {
  children: ReactNode
}

// 항상 글자 옆에 함께 쓰는 그림이라 화면 낭독기는 읽지 않는다
export function Icon({ size = 30, children }: IconFrameProps) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {children}
    </svg>
  )
}
