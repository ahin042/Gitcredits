import { Icon, type IconProps } from './Icon.tsx'

export function SaveIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M24 5V28M13 18L24 29L35 18M7 41H41" stroke="currentColor" strokeWidth="5" />
    </Icon>
  )
}
