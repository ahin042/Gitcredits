import { Icon, type IconProps } from './Icon.tsx'

export function CameraIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <path
        d="M12 18C15.866 18 19 14.866 19 11C19 7.13401 15.866 4 12 4C8.13401 4 5 7.13401 5 11C5 14.866 8.13401 18 12 18Z"
        fill="currentColor"
      />
      <path
        d="M26 18C29.866 18 33 14.866 33 11C33 7.13401 29.866 4 26 4C22.134 4 19 7.13401 19 11C19 14.866 22.134 18 26 18Z"
        fill="currentColor"
      />
      <path
        className="icon-hole"
        d="M12 13.5C13.3807 13.5 14.5 12.3807 14.5 11C14.5 9.61929 13.3807 8.5 12 8.5C10.6193 8.5 9.5 9.61929 9.5 11C9.5 12.3807 10.6193 13.5 12 13.5Z"
      />
      <path
        className="icon-hole"
        d="M26 13.5C27.3807 13.5 28.5 12.3807 28.5 11C28.5 9.61929 27.3807 8.5 26 8.5C24.6193 8.5 23.5 9.61929 23.5 11C23.5 12.3807 24.6193 13.5 26 13.5Z"
      />
      <path d="M4 20H31V41H4V20ZM34 27L44 21V40L34 34V27Z" fill="currentColor" />
    </Icon>
  )
}
