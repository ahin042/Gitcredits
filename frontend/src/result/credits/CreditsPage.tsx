import type { Credits, Role } from '../../api/types.ts'
import { ExtraIcon } from '../../icons/ExtraIcon.tsx'
import { count, percent } from '../../text/format.ts'
import { castDetail, ROLE_ICONS, ROLE_LABELS } from '../cast.ts'
import './CreditsPage.css'

// 이름을 크게 쓰는 역할. 모두가 같은 역할인 장르에서는 크기도 모두 같다
const BIG_ROLES: Role[] = ['LEAD', 'TWIST_LEAD']
// 크게 쓴 이름이 한 줄에 들어가는 글자 수
const MAX_BIG_NAME = 14

export function CreditsPage({ credits }: { credits: Credits }) {
  const { cast, others } = credits
  return (
    <main className="credits-page">
      <h1 className="credits-title">엔딩 크레딧</h1>
      <ul>
        {cast.map((member, index) => {
          const RoleIcon = ROLE_ICONS[member.role]
          const big = BIG_ROLES.includes(member.role)
          return (
            <li key={index} className={big ? 'credits-big' : undefined}>
              <RoleIcon size={big ? 34 : 26} />
              <span className="credits-role">{ROLE_LABELS[member.role]}</span>
              <strong className={member.name.length > MAX_BIG_NAME ? 'credits-long' : undefined}>{member.name}</strong>
              <span className="credits-detail">{castDetail(member, credits)}</span>
            </li>
          )
        })}
        {others && (
          <li>
            <ExtraIcon size={26} />
            <strong>외 {count(others.members)}명</strong>
            <span className="credits-detail">
              커밋 {count(others.count)}회, 전체의 {percent(others.share)}
            </span>
          </li>
        )}
      </ul>
    </main>
  )
}
