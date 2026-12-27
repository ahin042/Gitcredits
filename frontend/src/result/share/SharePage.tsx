import type { Credits } from '../../api/types.ts'
import { count } from '../../text/format.ts'
import { RisingText } from '../../text/RisingText.tsx'
import { LEGEND } from './cellLevel.ts'
import { ShareTable } from './ShareTable.tsx'
import './SharePage.css'

export function SharePage({ credits }: { credits: Credits }) {
  const { cast, others, periods } = credits
  const unit = periods[0].endsWith('월') ? '월' : '주차'
  return (
    <main className="share-page">
      <h1>
        <RisingText lines={[`누가 몇 ${unit}에 나왔는지 보면`]} durationMs={800} />
      </h1>
      <ShareTable cast={cast} periods={periods} />
      <div className="share-notes">
        <ul>
          {LEGEND.map(({ level, label }) => (
            <li key={level}>
              <span className="share-color" data-level={level} />
              {label}
            </li>
          ))}
        </ul>
        {others && (
          <p>
            외 {count(others.members)}명의 커밋 {count(others.count)}회는 표에 없습니다.
          </p>
        )}
      </div>
    </main>
  )
}
