import type { Paper } from './receiptContent.ts'
import './ReceiptOptions.css'

const PAPERS: { paper: Paper; label: string }[] = [
  { paper: 'white', label: '화이트' },
  { paper: 'black', label: '블랙' },
]

interface ReceiptOptionsProps {
  paper: Paper
  hidden: boolean
  me: string | null
  // 가리기 전 이름
  names: string[]
  onChange: (next: { paper: Paper; hidden: boolean; me: string | null }) => void
}

export function ReceiptOptions({ paper, hidden, me, names, onChange }: ReceiptOptionsProps) {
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
        // 번호로는 누가 나인지 알 수 없어, 펼친 목록에는 가리기 전 이름을 보여준다
        <select
          className="receipt-me"
          aria-label="가리지 않을 내 이름"
          value={me === null ? -1 : names.indexOf(me)}
          onChange={(event) => onChange({ paper, hidden, me: names[Number(event.target.value)] ?? null })}
        >
          <option value={-1}>내 이름 고르기</option>
          {names.map((name, index) => (
            <option key={index} value={index}>
              {name}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}
