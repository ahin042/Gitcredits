import { Icon, type IconProps } from './Icon.tsx'

export function FilmIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M4 8H44V40H4V8Z" fill="currentColor" />
      <path className="icon-hole" d="M7.5 12H11.5V17H7.5V12ZM36.5 12H40.5V17H36.5V12Z" />
      <path className="icon-hole" d="M7.5 21.5H11.5V26.5H7.5V21.5ZM36.5 21.5H40.5V26.5H36.5V21.5Z" />
      <path className="icon-hole" d="M7.5 31H11.5V36H7.5V31ZM36.5 31H40.5V36H36.5V31Z" />
      <path className="icon-hole" d="M20 17V31L30 24L20 17Z" />
    </Icon>
  )
}
