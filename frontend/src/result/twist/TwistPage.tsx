import type { CSSProperties } from 'react'
import type { Credits, Twist } from '../../api/types.ts'
import { RollingNumber } from '../../text/RollingNumber.tsx'
import { titleWidth } from '../title/titleContent.ts'
import { HiddenName } from './HiddenName.tsx'
import { RepositoryBars } from './RepositoryBars.tsx'
import { TwistChart, TwistList } from './TwistChart.tsx'
import { twistContent } from './twistContent.ts'
import './TwistPage.css'

export function TwistPage({ twist, credits }: { twist: Twist; credits: Credits }) {
  const { lines, value, hiddenName, details } = twistContent(twist, credits)
  return (
    <main className="twist-page">
      <div className="twist-text">
        <h1>
          {lines[0]}
          <br />
          {lines[1]}
        </h1>
        <p className="twist-value" style={{ '--value-width': titleWidth([value]).toFixed(2) } as CSSProperties}>
          <RollingNumber text={value} />
        </p>
        {details.map((detail, index) => (
          <p key={index} className="twist-detail">
            {index === 0 && hiddenName !== null && <HiddenName name={hiddenName} />}
            {detail}
          </p>
        ))}
      </div>
      <TwistFigure twist={twist} />
    </main>
  )
}

function TwistFigure({ twist }: { twist: Twist }) {
  switch (twist.type) {
    case 'SOLO_REPOSITORY':
      return <RepositoryBars repositories={twist.repositories} member={twist.member ?? ''} />
    case 'LATECOMER':
    case 'LAST_NAME':
      return <TwistList bars={twist.bars} />
    default:
      return <TwistChart bars={twist.bars} />
  }
}
