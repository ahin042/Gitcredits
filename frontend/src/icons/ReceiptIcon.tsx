import { Icon, type IconProps } from './Icon.tsx'

export function ReceiptIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M9 4H39V44L34 40L29 44L24 40L19 44L14 40L9 44V4Z" fill="currentColor" />
      <path className="icon-hole-line" d="M16 14H32M16 21H32M16 28H25" strokeWidth="3" />
    </Icon>
  )
}
