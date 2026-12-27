import { Icon, type IconProps } from './Icon.tsx'

// 막대와 몸통을 묶어 두면 클래퍼보드를 여닫는 움직임을 따로 줄 수 있다
export function ClapperIcon({ size }: IconProps) {
  return (
    <Icon size={size}>
      <g className="clapper-stick">
        <path d="M2.82 10.27L39.69 1.07L41.87 9.81L5 19L2.82 10.27Z" fill="currentColor" />
        <path className="icon-hole" d="M11.12 10.47L15.97 9.26L14.17 14.45L9.32 15.66L11.12 10.47Z" />
        <path className="icon-hole" d="M21.31 7.93L26.16 6.72L24.36 11.91L19.51 13.12L21.31 7.93Z" />
        <path className="icon-hole" d="M31.49 5.39L36.34 4.18L34.55 9.37L29.7 10.58L31.49 5.39Z" />
      </g>
      <g className="clapper-body">
        <path
          d="M5 19H43V40C43 40.7956 42.6839 41.5587 42.1213 42.1213C41.5587 42.6839 40.7957 43 40 43H8C7.20435 43 6.44129 42.6839 5.87868 42.1213C5.31607 41.5587 5 40.7956 5 40V19Z"
          fill="currentColor"
        />
        <path className="icon-hole-line" d="M10 26H38M10 32H26" strokeWidth="2" />
      </g>
    </Icon>
  )
}
