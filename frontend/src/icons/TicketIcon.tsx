import { Icon, type IconProps } from './Icon.tsx'

export function TicketIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path
        d="M3 12H45V19C43.6739 19 42.4021 19.5268 41.4645 20.4645C40.5268 21.4021 40 22.6739 40 24C40 25.3261 40.5268 26.5979 41.4645 27.5355C42.4021 28.4732 43.6739 29 45 29V36H3V29C4.32608 29 5.59785 28.4732 6.53553 27.5355C7.47322 26.5979 8 25.3261 8 24C8 22.6739 7.47322 21.4021 6.53553 20.4645C5.59785 19.5268 4.32608 19 3 19V12Z"
        fill="currentColor"
      />
      <path className="icon-hole-line" d="M31 15.5V19.5M31 22V26M31 28.5V32.5" strokeWidth="2.5" />
    </Icon>
  )
}
