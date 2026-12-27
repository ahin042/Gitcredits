import type { CSSProperties } from 'react'
import type { Credits, CreditsTarget } from '../../api/types.ts'
import { LinkIcon } from '../../icons/LinkIcon.tsx'
import { ReceiptIcon } from '../../icons/ReceiptIcon.tsx'
import { resultPath } from '../../routing/route.ts'
import { Button } from '../../ui/Button.tsx'
import { TextLink } from '../../ui/TextLink.tsx'
import { titleWidth } from '../title/titleContent.ts'
import { reportContent } from './reportContent.ts'
import { Ticket } from './Ticket.tsx'
import './ReportPage.css'

export function ReportPage({ target, credits }: { target: CreditsTarget; credits: Credits }) {
  const { genre, lines, facts } = reportContent(credits)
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
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="report-ticket">
        <Ticket credits={credits} />
        {/* PDF와 링크 복사는 다음 단계에서 연결한다 */}
        <div className="report-actions">
          <Button disabled>
            <ReceiptIcon size={18} />
            수행평가용 PDF 받기
          </Button>
          <Button look="outline" disabled>
            <LinkIcon size={18} />
            링크 복사
          </Button>
        </div>
        <TextLink href={resultPath(target, 'receipt')}>영수증 이미지로 공유하기</TextLink>
      </div>
    </main>
  )
}
