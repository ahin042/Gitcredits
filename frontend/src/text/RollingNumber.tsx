import type { CSSProperties } from 'react'
import { digitStrip, splitNumber } from './digits.ts'
import './RollingNumber.css'

// 자리마다 숫자가 굴러가다 멈추고 단위가 올라온다. 화면 낭독기에는 멈춘 값을 읽어준다
export function RollingNumber({ text }: { text: string }) {
  const { figures, unit } = splitNumber(text)
  return (
    <>
      <span className="rolling-number-label">{text}</span>
      <span aria-hidden="true">
        {[...figures].map((figure, index) =>
          /\d/.test(figure) ? (
            <RollingDigit key={index} digit={Number(figure)} order={figures.slice(0, index).replace(/\D/g, '').length} />
          ) : (
            figure
          ),
        )}
        <span className="rolling-unit">{unit}</span>
      </span>
    </>
  )
}

function RollingDigit({ digit, order }: { digit: number; order: number }) {
  const strip = digitStrip(digit)
  return (
    <span className="rolling-digit" style={{ '--index': order, '--rows': strip.length - 1 } as CSSProperties}>
      {digit}
      <span className="rolling-strip">
        {strip.map((passing, row) => (
          <span key={row}>{passing}</span>
        ))}
      </span>
    </span>
  )
}
