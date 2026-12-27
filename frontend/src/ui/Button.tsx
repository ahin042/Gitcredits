import type { ComponentProps } from 'react'
import './Button.css'

type Look = 'filled' | 'outline'

interface ButtonProps extends Omit<ComponentProps<'button'>, 'className'> {
  look?: Look
}

interface ButtonLinkProps extends Omit<ComponentProps<'a'>, 'className'> {
  look?: Look
}

export function Button({ look = 'filled', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={classOf(look)} {...props} />
}

// 다른 화면으로 옮기는 버튼은 새 탭에서도 열 수 있게 링크로 만든다
export function ButtonLink({ look = 'filled', children, ...props }: ButtonLinkProps) {
  return (
    <a className={classOf(look)} {...props}>
      {children}
    </a>
  )
}

function classOf(look: Look): string {
  return `button button-${look}`
}
