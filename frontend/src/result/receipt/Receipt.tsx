import { BARCODE, TEETH, TOOTH_HEIGHT, type Paper, type ReceiptContent } from './receiptContent.ts'
import './Receipt.css'

export function Receipt({ content, paper }: { content: ReceiptContent; paper: Paper }) {
  const { summary, dense, rows, total, fees, notes, genre } = content
  return (
    <section
      className="receipt"
      data-theme={paper === 'white' ? 'white' : 'ink'}
      data-dense={dense}
      style={{ clipPath: PAPER_SHAPE }}
    >
      <h2>팀플 영수증</h2>
      <p className="receipt-summary">{summary}</p>
      <ul>
        {rows.map((row, index) => (
          <li key={index}>
            <span>{row.role}</span>
            <strong title={row.name}>{row.name}</strong>
            <b>{row.count}</b>
          </li>
        ))}
      </ul>
      <dl>
        <div className="receipt-total">
          <dt>합계</dt>
          <dd>{total}</dd>
        </div>
        {fees.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="receipt-notes">
        {notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
      <div className="receipt-barcode" aria-hidden="true">
        {BARCODE.map((width, index) => (
          <span key={index} style={{ width }} />
        ))}
      </div>
      <p className="receipt-footer">
        <span>{genre}</span>
        <span>Gitcredits</span>
      </p>
    </section>
  )
}

// 위아래를 톱니처럼 잘라 낸 모양
const PAPER_SHAPE = (() => {
  const edge = Array.from({ length: TEETH * 2 + 1 }, (_, index) => ({
    x: `${(index * 50) / TEETH}%`,
    inset: index % 2 === 0 ? TOOTH_HEIGHT : 0,
  }))
  const top = edge.map(({ x, inset }) => `${x} ${inset}px`)
  const bottom = edge.toReversed().map(({ x, inset }) => `${x} calc(100% - ${inset}px)`)
  return `polygon(${[...top, ...bottom].join(', ')})`
})()
