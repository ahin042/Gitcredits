import { Icon, type IconProps } from './Icon.tsx'

export function CoffeeIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path
        d="M33 14H36.5C38.0913 14 39.6174 14.6321 40.7426 15.7574C41.8679 16.8826 42.5 18.4087 42.5 20C42.5 21.5913 41.8679 23.1174 40.7426 24.2426C39.6174 25.3679 38.0913 26 36.5 26H33"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        d="M7 9H34V25C34 27.3869 33.0518 29.6761 31.364 31.364C29.6761 33.0518 27.3869 34 25 34H16C13.6131 34 11.3239 33.0518 9.63604 31.364C7.94821 29.6761 7 27.3869 7 25V9Z"
        fill="currentColor"
      />
      <path d="M5 38H36V42H5V38Z" fill="currentColor" />
    </Icon>
  )
}
