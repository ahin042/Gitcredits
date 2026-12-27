import type { Credits, CreditsTarget } from '../../api/types.ts'
import { LinkIcon } from '../../icons/LinkIcon.tsx'
import { SaveIcon } from '../../icons/SaveIcon.tsx'
import { resultPath, type ResultView } from '../../routing/route.ts'
import { Button } from '../../ui/Button.tsx'
import { TextLink } from '../../ui/TextLink.tsx'
import { Receipt } from './Receipt.tsx'
import { receiptContent } from './receiptContent.ts'
import { ReceiptOptions } from './ReceiptOptions.tsx'
import { COPY_LABELS, useCopyLink } from './useCopyLink.ts'
import { useSaveImage } from './useSaveImage.ts'
import './ReceiptPage.css'

interface ReceiptPageProps {
  target: CreditsTarget
  view: ResultView
  // 이름을 가렸으면 이미 번호로 바뀐 결과다
  credits: Credits
  // 가리기 전 이름. credits의 cast와 같은 순서다
  names: string[]
}

export function ReceiptPage({ target, view, credits, names }: ReceiptPageProps) {
  const { paper, hidden, me } = view
  const content = receiptContent(credits)
  const image = useSaveImage(content, paper, `gitcredits-${target.repository ?? target.owner}.png`)
  const link = useCopyLink(resultPath(target, 'receipt', { paper, hidden, me }))
  return (
    <main className="receipt-page">
      <div className="receipt-text">
        <h1>
          영수증
          <br />
          나왔습니다
        </h1>
        <p className="receipt-guide">이미지로 저장해서 단톡방에 올리세요.</p>
        <ReceiptOptions
          paper={paper}
          hidden={hidden}
          me={me}
          names={names}
          rows={content.rows.slice(0, names.length)}
          // 고를 때마다 뒤로 가기가 쌓이지 않게 지금 주소를 바꾼다
          onChange={(next) => window.location.replace(resultPath(target, 'receipt', next))}
        />
        <div className="receipt-actions">
          <Button disabled={image.status === 'saving'} onClick={() => void image.save()}>
            <SaveIcon size={18} />
            이미지 저장
          </Button>
          <Button look="outline" onClick={() => void link.copy()}>
            <LinkIcon size={18} />
            <span aria-live="polite">{COPY_LABELS[link.status]}</span>
          </Button>
        </div>
        <p className="receipt-status" aria-live="polite">
          {image.status === 'failed' && '이미지를 만들지 못했습니다. 다시 눌러 주세요.'}
          {link.status === 'failed' && '링크를 복사하지 못했습니다. 주소창의 주소를 복사해 주세요.'}
        </p>
        <TextLink href={resultPath(target, 'report', { hidden, me })}>리포트로 돌아가기</TextLink>
      </div>
      <Receipt content={content} paper={paper} />
    </main>
  )
}
