import type { RepositoryBar } from '../../api/types.ts'
import { indexStyle } from '../../motion/indexStyle.ts'
import { count, percent, shorten } from '../../text/format.ts'
import './RepositoryBars.css'

const MAX_NAME = 10

// 저장소마다 전체 커밋 가운데 한 사람이 한 만큼을 칠한다
export function RepositoryBars({ repositories, member }: { repositories: RepositoryBar[]; member: string }) {
  return (
    <ul className="repository-bars">
      {repositories.map(({ name, total, count: own, share }, index) => (
        <li key={name} style={indexStyle(index)}>
          <p className="repository-name">
            <strong title={name}>{name}</strong>
            <span>
              {shorten(member, MAX_NAME)} {percent(share)}
            </span>
          </p>
          <div className="repository-bar">
            <div style={{ width: `${share}%` }} />
          </div>
          <p className="repository-count">
            {count(total)}회 중 {count(own)}회
          </p>
        </li>
      ))}
    </ul>
  )
}
