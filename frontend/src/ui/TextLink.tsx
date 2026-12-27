import type { ComponentProps } from 'react'
import './TextLink.css'

// 버튼 옆이나 아래에 두는 밑줄 링크
export function TextLink({ children, ...props }: Omit<ComponentProps<'a'>, 'className'>) {
  return (
    <a className="text-link" {...props}>
      {children}
    </a>
  )
}
