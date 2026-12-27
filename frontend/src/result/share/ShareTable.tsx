import type { CSSProperties } from 'react'
import type { CastMember } from '../../api/types.ts'
import { indexStyle } from '../../motion/indexStyle.ts'
import { count } from '../../text/format.ts'
import { cellLevel } from './cellLevel.ts'
import './ShareTable.css'

// 휴대폰에서 기간을 모두 쓸 수 있는 칸 수
const MAX_WIDE = 8

// 줄은 팀원, 칸은 한 주나 한 달이다
export function ShareTable({ cast, periods }: { cast: CastMember[]; periods: string[] }) {
  return (
    <table
      className="share-table"
      data-dense={periods.length > MAX_WIDE}
      style={{ '--share-periods': periods.length } as CSSProperties}
    >
      <tbody>
        {cast.map((member, row) => (
          <tr key={row} style={{ '--row': row } as CSSProperties}>
            <th scope="row">
              <span className="share-name" title={member.name}>
                {member.name}
              </span>
              <span className="share-count">{count(member.count)}회</span>
            </th>
            {member.counts.map((commits, column) => (
              <td key={column} data-level={cellLevel(commits)} style={indexStyle(column)}>
                {commits > 0 && <span className="share-commits">{count(commits)}</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td aria-label="기간" />
          {periods.map((period, column) => (
            <th key={column} scope="col">
              {period}
            </th>
          ))}
        </tr>
      </tfoot>
    </table>
  )
}
