import type { CSSProperties } from 'react'
import type { Credits, CreditsTarget } from '../../api/types.ts'
import { LinkIcon } from '../../icons/LinkIcon.tsx'
import { ReceiptIcon } from '../../icons/ReceiptIcon.tsx'
import { indexStyle } from '../../motion/indexStyle.ts'
import { resultPath } from '../../routing/route.ts'
import { markNext } from '../../routing/transition.ts'
import { Button } from '../../ui/Button.tsx'
import { TextLink } from '../../ui/TextLink.tsx'
import { COPY_LABELS, useCopyLink } from '../receipt/useCopyLink.ts'
import { titleWidth } from '../title/titleContent.ts'
import { reportContent } from './reportContent.ts'
import { Ticket } from './Ticket.tsx'
import { usePrint } from './usePrint.ts'
import './ReportPage.css'
import './print.css'

interface ReportPageProps {
  target: CreditsTarget
  hidden: boolean
  me: string | null
  credits: Credits
}

export function ReportPage({ target, hidden, me, credits }: ReportPageProps) {
  const { genre, lines, facts } = reportContent(credits)
  const print = usePrint(`${target.repository ?? target.owner} 기여도 증명서`)
  const link = useCopyLink(resultPath(target, 'report', { hidden, me }))
  const receiptPath = resultPath(target, 'receipt', { hidden, me })
  return (
    <main className="report-page">
      <div className="report-summary">
        <div className="report-genre">
          <p className="report-heading">이 팀플의 장르</p>
          <h1 style={{ '--title-width': titleWidth([genre]).toFixed(2) } as CSSProperties}>{genre}</h1>
          <p className="report-lines">
            {lines[0]}
            <br />
            {lines[1]}
          </p>
        </div>
        <dl>
          {facts.map(({ label, value }, index) => (
            <div key={label} style={indexStyle(index)}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="report-ticket">
        <Ticket credits={credits} />
        <div className="report-actions">
          <Button onClick={print}>
            <ReceiptIcon size={18} />
            수행평가용 PDF 받기
          </Button>
          <Button look="outline" onClick={() => void link.copy()}>
            <LinkIcon size={18} />
            <span aria-live="polite">{COPY_LABELS[link.status]}</span>
          </Button>
        </div>
        <TextLink href={receiptPath} onClick={() => markNext(receiptPath)}>
          영수증 이미지로 공유하기
        </TextLink>
      </div>
    </main>
  )
}
