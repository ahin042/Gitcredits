import type { CSSProperties } from 'react'
import type { Credits } from '../../api/types.ts'
import { RisingText } from '../../text/RisingText.tsx'
import { LIMITED_NOTE } from '../limitedNote.ts'
import { ClapperBoard } from './ClapperBoard.tsx'
import { titleContent, titleWidth } from './titleContent.ts'
import './TitlePage.css'

export function TitlePage({ credits }: { credits: Credits }) {
  const { heading, lines, detail } = titleContent(credits)
  return (
    <main className="title-page">
      <div className="title-text">
        <p className="title-heading">{heading}</p>
        <h1 style={{ '--title-width': titleWidth(lines).toFixed(2) } as CSSProperties}>
          <RisingText lines={lines} durationMs={1000} />
        </h1>
        <p className="title-detail">{detail}</p>
        {credits.limited && <p className="title-limited">{LIMITED_NOTE}</p>}
      </div>
      <div className="title-clapper">
        <ClapperBoard />
      </div>
    </main>
  )
}
