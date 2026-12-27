import { Icon, type IconProps } from './Icon.tsx'

export function LeadIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path
        d="M24 6.5L29.05 18.54L42.07 19.63L32.18 28.16L35.17 40.87L24 34.1L12.83 40.87L15.82 28.16L5.93 19.63L18.95 18.54L24 6.5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </Icon>
  )
}
