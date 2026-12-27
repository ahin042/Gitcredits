import type { Paper } from './receiptContent.ts'
import './ReceiptOptions.css'

const PAPERS: { paper: Paper; label: string }[] = [
  { paper: 'white', label: '화이트' },
  { paper: 'black', label: '블랙' },
]

interface ReceiptOptionsProps {
  paper: Paper
  onChange: (paper: Paper) => void
}

export function ReceiptOptions({ paper, onChange }: ReceiptOptionsProps) {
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
              onChange={() => onChange(option.paper)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
    </div>
  )
}
