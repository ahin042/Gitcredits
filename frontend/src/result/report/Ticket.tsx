import type { CSSProperties } from 'react'
import type { Credits } from '../../api/types.ts'
import { ExtraIcon } from '../../icons/ExtraIcon.tsx'
import { indexStyle } from '../../motion/indexStyle.ts'
import { count, percent, shorten } from '../../text/format.ts'
import { ROLE_ICONS, ROLE_LABELS } from '../cast.ts'
import './Ticket.css'

// 분량이 많은 사람부터 진하게 칠한다. 마지막 사람은 흰색이다
const SHADES = ['#111', '#4a3e00', '#6b5a00', '#8a7400', '#a88e00', '#c4a600', '#e6d27a', '#fff']
const OTHERS_SHADE = '#f7eab0'

const MAX_NAME = 28
// 이보다 많으면 줄을 좁혀 버튼까지 한 화면에 들어오게 한다
const MAX_WIDE = 4

export function Ticket({ credits }: { credits: Credits }) {
  const { cast, others, owner, repository, total } = credits
  const rows = cast.length + (others ? 1 : 0)
  return (
    <section
      className="ticket"
      data-theme="yellow"
      data-dense={rows > MAX_WIDE}
      style={{ '--ticket-rows': rows } as CSSProperties}
    >
      <h2>기여도 증명서</h2>
      <p>
        {shorten(repository ?? owner, MAX_NAME)}, 커밋 {count(total)}회
      </p>
      <div className="ticket-bar" aria-hidden="true">
        {cast.map((member, index) => (
          <span key={index} style={segment(member.count, shadeOf(index, cast.length), index)} />
        ))}
        {others && <span style={segment(others.count, OTHERS_SHADE, cast.length)} />}
      </div>
      <ul>
        {cast.map((member, index) => {
          const RoleIcon = ROLE_ICONS[member.role]
          return (
            <li key={index} style={indexStyle(index)}>
              <RoleIcon size={26} />
              <span>{ROLE_LABELS[member.role]}</span>
              <strong title={member.name}>{member.name}</strong>
              <b>{percent(member.share)}</b>
            </li>
          )
        })}
        {others && (
          <li style={indexStyle(cast.length)}>
            <ExtraIcon size={26} />
            <span />
            <strong>외 {count(others.members)}명</strong>
            <b>{percent(others.share)}</b>
          </li>
        )}
      </ul>
    </section>
  )
}

function segment(commits: number, background: string, index: number): CSSProperties {
  return { ...indexStyle(index), flexGrow: commits, background }
}

// 사람이 적으면 색 사이를 건너뛰어 서로 잘 구분되게 한다
function shadeOf(index: number, members: number): string {
  return SHADES[members === 1 ? 0 : Math.round((index * (SHADES.length - 1)) / (members - 1))]
}
