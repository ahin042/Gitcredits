import { Icon, type IconProps } from './Icon.tsx'

export function StuntIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M28 3L9 27H22L19 45L39 19H26L28 3Z" fill="currentColor" />
    </Icon>
  )
}
