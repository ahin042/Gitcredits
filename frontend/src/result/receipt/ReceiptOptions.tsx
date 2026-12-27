import type { Paper, ReceiptContent } from './receiptContent.ts'
import './ReceiptOptions.css'

const PAPERS: { paper: Paper; label: string }[] = [
  { paper: 'white', label: '화이트' },
  { paper: 'black', label: '블랙' },
]

interface ReceiptOptionsProps {
  paper: Paper
  hidden: boolean
  me: string | null
  // 가리기 전 이름. rows와 같은 순서다
  names: string[]
  rows: ReceiptContent['rows']
  onChange: (next: { paper: Paper; hidden: boolean; me: string | null }) => void
}

export function ReceiptOptions({ paper, hidden, me, names, rows, onChange }: ReceiptOptionsProps) {
  return (
    <div className="receipt-options">
      <fieldset>
        <legend>영수증 색</legend>
        {PAPERS.map((option) => (
          <label key={option.paper}>
            <input
              type="radio"
              name="paper"
              checked={option.paper === paper}
              onChange={() => onChange({ paper: option.paper, hidden, me })}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <label className="receipt-hide">
        <input
          type="checkbox"
          checked={hidden}
          onChange={(event) => onChange({ paper, hidden: event.target.checked, me })}
        />
        팀원 이름 가리기
      </label>
      {hidden && (
        // 링크를 받은 사람에게 이름이 드러나지 않게 가린 이름으로 고른다
        <select
          className="receipt-me"
          aria-label="가리지 않을 내 이름"
          value={me === null ? -1 : names.indexOf(me)}
          onChange={(event) => onChange({ paper, hidden, me: names[Number(event.target.value)] ?? null })}
        >
          <option value={-1}>내 이름도 가리기</option>
          {rows.map((row, index) => (
            <option key={index} value={index}>
              나는 {row.name} ({row.count})
            </option>
          ))}
        </select>
      )}
    </div>
  )
}
