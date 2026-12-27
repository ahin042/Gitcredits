import type { CSSProperties } from 'react'
import type { TwistBar } from '../../api/types.ts'
import { indexStyle } from '../../motion/indexStyle.ts'
import { count } from '../../text/format.ts'
import './TwistChart.css'

// 이보다 많으면 막대가 좁아 이름과 숫자를 골라서 쓴다
const MAX_WIDE = 8
const MAX_WEEKS = 16

export function TwistChart({ bars }: { bars: TwistBar[] }) {
  const highest = Math.max(...bars.map((bar) => bar.count), 1)
  const wide = bars.length <= MAX_WIDE
  const peak = bars.findIndex((bar) => bar.highlighted && bar.count === highest)
  return (
    <ol className="twist-chart" data-dense={!wide} style={barsStyle(bars)}>
      {bars.map((bar, index) => (
        <li key={index} data-highlighted={bar.highlighted} style={indexStyle(index)}>
          <div className="twist-bar" style={{ height: heightOf(bar.count, highest) }}>
            <span className="twist-count" data-quiet={!wide && (index !== peak || bars.length > MAX_WEEKS)}>
              {count(bar.count)}
            </span>
          </div>
          <span className="twist-label" title={bar.label} data-quiet={!wide && !showsLabel(bars, index)}>
            {bar.label}
          </span>
        </li>
      ))}
    </ol>
  )
}

// 막대가 많을수록 빨리 이어져야 강조한 막대가 마지막에 나온다
function barsStyle(bars: TwistBar[]): CSSProperties {
  return { '--bars': bars.length } as CSSProperties
}

// 커밋이 없는 칸도 자리는 보이게 하고, 조금이라도 있으면 그보다 높게 그린다
function heightOf(commits: number, highest: number): string {
  return commits === 0 ? '2px' : `max(4px, ${(100 * commits) / highest}%)`
}

// 시간은 6시간마다, 주는 처음과 끝과 5주마다 쓴다. 월은 짧아 모두 쓴다
function showsLabel(bars: TwistBar[], index: number): boolean {
  const { label } = bars[index]
  if (label.endsWith('시')) {
    return index % 6 === 0
  }
  const last = bars.length - 1
  return label.endsWith('월') || index === 0 || index === last || ((index + 1) % 5 === 0 && last - index > 1)
}

// 한 사람이 언제 나타났는지 볼 때는 막대 대신 목록으로 쓴다
export function TwistList({ bars }: { bars: TwistBar[] }) {
  return (
    <ol className="twist-list" data-dense={bars.length > MAX_WIDE} style={barsStyle(bars)}>
      {bars.map((bar, index) => (
        <li key={index} data-highlighted={bar.highlighted} style={indexStyle(index)}>
          <span>{bar.label}</span>
          <span>
            {bar.highlighted && '커밋 '}
            {count(bar.count)}회
          </span>
        </li>
      ))}
    </ol>
  )
}
