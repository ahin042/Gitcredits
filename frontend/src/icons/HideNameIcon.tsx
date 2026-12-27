import { Icon, type IconProps } from './Icon.tsx'

export function HideNameIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path
        d="M3 24C3 24 11 11 24 11C37 11 45 24 45 24C45 24 37 37 24 37C11 37 3 24 3 24Z"
        fill="currentColor"
      />
      <path
        className="icon-hole"
        d="M24 30C27.3137 30 30 27.3137 30 24C30 20.6863 27.3137 18 24 18C20.6863 18 18 20.6863 18 24C18 27.3137 20.6863 30 24 30Z"
      />
      <path className="icon-hole-line" d="M12 45L42 7" strokeWidth="4" />
      <path d="M8 43L38 5" stroke="currentColor" strokeWidth="4" />
    </Icon>
  )
}
