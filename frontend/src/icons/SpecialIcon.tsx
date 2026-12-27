import { Icon, type IconProps } from './Icon.tsx'

export function SpecialIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path
        d="M24 3C26 17 31 22 45 24C31 26 26 31 24 45C22 31 17 26 3 24C17 22 22 17 24 3Z"
        fill="currentColor"
      />
    </Icon>
  )
}
