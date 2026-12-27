import { Icon, type IconProps } from './Icon.tsx'

export function SupportingIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path
        d="M24 24C28.9706 24 33 19.9706 33 15C33 10.0294 28.9706 6 24 6C19.0294 6 15 10.0294 15 15C15 19.9706 19.0294 24 24 24Z"
        fill="currentColor"
      />
      <path
        d="M8 42C8 38.0218 9.68571 34.2064 12.6863 31.3934C15.6869 28.5804 19.7565 27 24 27C28.2435 27 32.3131 28.5804 35.3137 31.3934C38.3143 34.2064 40 38.0218 40 42H8Z"
        fill="currentColor"
      />
    </Icon>
  )
}
