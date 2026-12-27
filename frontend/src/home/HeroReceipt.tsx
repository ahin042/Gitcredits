import { Receipt } from '../result/receipt/Receipt.tsx'
import type { ReceiptContent } from '../result/receipt/receiptContent.ts'
import './HeroReceipt.css'

const EXAMPLE: ReceiptContent = {
  summary: '우리 팀, 8주',
  dense: false,
  rows: [
    { role: '주연', name: 'kimharu01', count: '151회' },
    { role: '조연', name: 'leebada02', count: '48회' },
    { role: '특별출연', name: 'noeul-park', count: '13회' },
    { role: '엑스트라', name: 'hanbyeol-kr', count: '2회' },
  ],
  total: '214회',
  fees: [
    { label: '독박 할증', value: '+70.6%' },
    { label: '하루 최다 주문', value: '38회' },
  ],
  notes: ['엑스트라 1명은 서비스로 드렸습니다.', '단순 변심에 의한 팀원 교환은 불가합니다.'],
  genre: '장르: 원맨쇼',
}

// 어떤 결과가 나오는지 보여주는 예시 영수증. 꾸미는 그림이라 화면 낭독기는 읽지 않는다
export function HeroReceipt() {
  return (
    <div className="hero-receipt" data-theme="ink" aria-hidden="true">
      <Receipt content={EXAMPLE} paper="white" />
    </div>
  )
}
