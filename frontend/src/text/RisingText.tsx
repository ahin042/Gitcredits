import { Fragment, type CSSProperties } from 'react'
import { indexStyle } from '../motion/indexStyle.ts'
import './RisingText.css'

interface RisingTextProps {
  lines: string[]
  // 첫 글자가 움직이기 시작해 마지막 글자가 멈출 때까지의 시간
  durationMs: number
}

// 한 글자가 움직이는 시간. 다음 글자가 출발하기까지의 시간이 1이다
const RISE = 1.54

// 한 글자씩 아래에서 올라온다. 화면 낭독기에는 나누지 않은 글자를 읽어준다
export function RisingText({ lines, durationMs }: RisingTextProps) {
  const total = lines.join('').replaceAll(' ', '').length
  const step = durationMs / (total - 1 + RISE)
  const style = { '--step': `${step.toFixed(1)}ms`, '--letter-duration': `${(step * RISE).toFixed(1)}ms` }
  return (
    <>
      <span className="rising-text-label">{lines.join(' ')}</span>
      <span className="rising-text" style={style as CSSProperties} aria-hidden="true">
        {lines.map((line, row) => {
          const before = lines.slice(0, row).join('').replaceAll(' ', '').length
          return (
            <Fragment key={row}>
              {row > 0 && <br />}
              {[...line].map((letter, index) =>
                // 띄어쓰기는 자리만 차지하고 순서에는 세지 않는다
                letter === ' ' ? (
                  ' '
                ) : (
                  <span key={index} style={indexStyle(before + line.slice(0, index).replaceAll(' ', '').length)}>
                    {letter}
                  </span>
                ),
              )}
            </Fragment>
          )
        })}
      </span>
    </>
  )
}
