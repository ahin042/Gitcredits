import { Icon, type IconProps } from './Icon.tsx'

export function CommitIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M2 24H14M34 24H46" stroke="currentColor" strokeWidth="4.5" />
      <path
        d="M33 24C33 28.9706 28.9706 33 24 33C19.0294 33 15 28.9706 15 24C15 19.0294 19.0294 15 24 15C28.9706 15 33 19.0294 33 24Z"
        stroke="currentColor"
        strokeWidth="4.5"
      />
    </Icon>
  )
}
