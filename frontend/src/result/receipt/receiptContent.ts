import type { Credits } from '../../api/types.ts'
import { count, percent, shorten } from '../../text/format.ts'
import { ROLE_LABELS } from '../cast.ts'
import { LIMITED_NOTE } from '../limitedNote.ts'
import { GENRE_LABELS } from '../report/reportContent.ts'

// 영수증 종이 색
export type Paper = 'white' | 'black'

export interface ReceiptContent {
  summary: string
  // 줄을 좁혀 여러 명이 들어가게 한다
  dense: boolean
  rows: { role: string; name: string; count: string }[]
  total: string
  fees: { label: string; value: string }[]
  notes: string[]
  genre: string
}

const MAX_NAME = 28
const MAX_WIDE = 4

// 바코드의 막대 너비. 막대 사이는 모두 BARCODE_GAP만큼 띄운다
export const BARCODE = [
  3, 2, 5, 2, 3, 6, 2, 4, 2, 3, 5, 2, 6, 3, 2, 4, 3, 2, 5, 2, 3, 6, 2, 4, 2, 3, 5, 2, 6, 3, 2, 4, 3, 2, 5, 2, 3, 6, 2,
]
export const BARCODE_GAP = 5

// 종이 위아래의 뾰족한 이. 너비 400px인 종이에 20개가 들어간다
export const TEETH = 20
export const TOOTH_HEIGHT = 12

export function receiptContent(credits: Credits): ReceiptContent {
  const { cast, others } = credits
  const rows = cast.map((member) => ({
    role: ROLE_LABELS[member.role],
    name: member.name,
    count: `${count(member.count)}회`,
  }))
  if (others) {
    rows.push({ role: '', name: `외 ${count(others.members)}명`, count: `${count(others.count)}회` })
  }
  const dense = rows.length > MAX_WIDE
  return {
    summary: `${shorten(credits.repository ?? credits.owner, MAX_NAME)}, ${credits.weeks}주`,
    dense,
    rows,
    total: `${count(credits.total)}회`,
    fees: [...genreFees(credits), { label: '하루 최다 주문', value: `${count(credits.busiestDay.count)}회` }],
    notes: notesOf(credits, dense),
    genre: `장르: ${GENRE_LABELS[credits.genre]}`,
  }
}

function genreFees({ genre, cast, twists, activeWeeks }: Credits): ReceiptContent['fees'] {
  const value = `+${percent(twists[0].value)}`
  switch (genre) {
    case 'ONE_MAN_SHOW':
      return [{ label: '독박 할증', value: `+${percent(cast[0].share)}` }]
    case 'BUDDY':
      return [{ label: '2인 세트 할증', value }]
    case 'ENSEMBLE':
      return [{ label: '더치페이 오차', value: `${percent(twists[0].value)}p` }]
    case 'DISASTER':
      return [{ label: '마감 임박 할증', value }]
    case 'HORROR':
      return [{ label: '심야 할증', value }]
    case 'OPEN_ENDING':
      return [{ label: '조기 폐업', value: `${activeWeeks}주 만에` }]
    case 'TWIST_THRILLER':
      return [{ label: '막판 추가 주문', value }]
    case 'OMNIBUS':
      return []
  }
}

function notesOf({ cast, memberCount, limited }: Credits, dense: boolean): string[] {
  const notes = [memberCount === 1 ? '교환할 팀원이 없습니다.' : '단순 변심에 의한 팀원 교환은 불가합니다.']
  if (limited) {
    return [LIMITED_NOTE, ...notes]
  }
  const extras = cast.filter(({ role }) => role === 'EXTRA').length
  return extras > 0 && !dense ? [`엑스트라 ${extras}명은 서비스로 드렸습니다.`, ...notes] : notes
}
