import type { Paper } from './receiptContent.ts'
import './ReceiptOptions.css'

const PAPERS: { paper: Paper; label: string }[] = [
  { paper: 'white', label: '화이트' },
  { paper: 'black', label: '블랙' },
]

interface ReceiptOptionsProps {
  paper: Paper
  hidden: boolean
  onChange: (next: { paper: Paper; hidden: boolean }) => void
}

export function ReceiptOptions({ paper, hidden, onChange }: ReceiptOptionsProps) {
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
              onChange={() => onChange({ paper: option.paper, hidden })}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <label className="receipt-hide">
        <input
          type="checkbox"
          checked={hidden}
          onChange={(event) => onChange({ paper, hidden: event.target.checked })}
        />
        팀원 이름 가리기
      </label>
    </div>
  )
}
