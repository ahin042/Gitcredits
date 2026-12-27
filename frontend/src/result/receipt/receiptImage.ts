import { BARCODE, BARCODE_GAP, TEETH, TOOTH_HEIGHT, type Paper, type ReceiptContent } from './receiptContent.ts'

// 640x800으로 그린 것을 2배로 키워 1280x1600 이미지를 만든다
const WIDTH = 640
const HEIGHT = 800
const SCALE = 2

const FONT = '"IBM Plex Sans KR", system-ui, sans-serif'
const BACKGROUND = '#ffd400'
const COLORS = {
  white: { paper: '#fff', text: '#111', muted: '#595959', accent: '#111' },
  black: { paper: '#111', text: '#fff', muted: '#b3b3b3', accent: '#ffd400' },
}

const PAPER_WIDTH = 400
const PADDING = 36
const LINE = 2
const HEADING = 54
const SUMMARY = 22.5
const TOTAL = 52
const FEE = 28
const NOTE = 21
const FOOTER_GAP = 14
const FOOTER = 24

// Receipt.css와 같은 크기다. gaps는 위에서부터 구역 사이의 간격이다
const SIZES = {
  wide: {
    top: 36,
    bottom: 50,
    row: 42,
    nameLeft: 92,
    name: 18,
    role: 16,
    barcode: 52,
    gaps: { summary: 15.5, rows: 7.5, rowsEnd: 16.5, total: 12, fees: 10, feesEnd: 14, notes: 14, barcode: 22 },
  },
  dense: {
    top: 30,
    bottom: 44,
    row: 32,
    nameLeft: 88,
    name: 17,
    role: 15,
    barcode: 48,
    gaps: { summary: 13.5, rows: 8.75, rowsEnd: 13.25, total: 12, fees: 8, feesEnd: 10, notes: 12, barcode: 15 },
  },
}

export function receiptHeight({ dense, rows, fees, notes }: ReceiptContent): number {
  const { top, bottom, row, barcode, gaps } = dense ? SIZES.dense : SIZES.wide
  const spaces = Object.values(gaps).reduce((sum, gap) => sum + gap, 0)
  const lists = rows.length * row + fees.length * FEE + notes.length * NOTE
  return top + HEADING + SUMMARY + lists + TOTAL + 3 * LINE + barcode + FOOTER_GAP + FOOTER + bottom + spaces
}

export async function drawReceipt(content: ReceiptContent, paper: Paper): Promise<Blob> {
  await loadFonts(content)
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH * SCALE
  canvas.height = HEIGHT * SCALE
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas를 쓸 수 없습니다')
  }
  context.scale(SCALE, SCALE)
  context.fillStyle = BACKGROUND
  context.fillRect(0, 0, WIDTH, HEIGHT)
  context.translate((WIDTH - PAPER_WIDTH) / 2, (HEIGHT - receiptHeight(content)) / 2)
  drawPaper(context, content, COLORS[paper].paper)
  drawContent(context, content, COLORS[paper])
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('이미지를 만들지 못했습니다'))), 'image/png')
  })
}

// 글꼴은 글자마다 나뉘어 있어 영수증에 쓸 글자를 알려주고 받아 둔다
async function loadFonts(content: ReceiptContent): Promise<void> {
  const text = `팀플 영수증 합계 Gitcredits …${JSON.stringify(content)}`
  await Promise.all([400, 600, 700].map((weight) => document.fonts.load(`${weight} 18px ${FONT}`, text)))
}

function drawPaper(context: CanvasRenderingContext2D, content: ReceiptContent, color: string): void {
  const height = receiptHeight(content)
  const half = PAPER_WIDTH / TEETH / 2
  const points = Array.from({ length: TEETH * 2 + 1 }, (_, index) => index)
  context.beginPath()
  for (const index of points) {
    context.lineTo(index * half, index % 2 === 0 ? TOOTH_HEIGHT : 0)
  }
  for (const index of points.toReversed()) {
    context.lineTo(index * half, height - (index % 2 === 0 ? TOOTH_HEIGHT : 0))
  }
  context.closePath()
  context.fillStyle = color
  context.fill()
}

// 위에서부터 y를 옮기며 차례로 그린다
function drawContent(context: CanvasRenderingContext2D, content: ReceiptContent, colors: (typeof COLORS)[Paper]): void {
  const { dense, summary, rows, total, fees, notes, genre } = content
  const sizes = dense ? SIZES.dense : SIZES.wide
  const { gaps } = sizes
  const left = PADDING
  const right = PAPER_WIDTH - PADDING
  let y = sizes.top

  // 한 줄을 height 높이의 가운데에 쓴다. max보다 길면 뒤를 …로 줄인다
  function write(text: string, x: number, height: number, font: string, color: string, max = right - left): number {
    context.font = `${font} ${FONT}`
    context.fillStyle = color
    context.textAlign = x === right ? 'right' : 'left'
    const { fontBoundingBoxAscent, fontBoundingBoxDescent } = context.measureText(text)
    context.fillText(fit(context, text, max), x, y + (height + fontBoundingBoxAscent - fontBoundingBoxDescent) / 2)
    return context.measureText(text).width
  }

  function drawLine(): void {
    context.fillStyle = colors.text
    for (let x = left; x < right; x += 14) {
      context.fillRect(x, y, Math.min(8, right - x), LINE)
    }
    y += LINE
  }

  write('팀플 영수증', left, HEADING, '700 36px', colors.text)
  y += HEADING
  write(summary, left, SUMMARY, '400 15px', colors.muted)
  y += SUMMARY + gaps.summary
  drawLine()
  y += gaps.rows
  for (const row of rows) {
    const used = write(row.count, right, sizes.row, `600 ${sizes.name}px`, colors.text)
    write(row.role, left, sizes.row, `400 ${sizes.role}px`, colors.muted)
    const nameLeft = left + sizes.nameLeft
    write(row.name, nameLeft, sizes.row, `600 ${sizes.name}px`, colors.text, right - used - 12 - nameLeft)
    y += sizes.row
  }
  y += gaps.rowsEnd
  drawLine()
  y += gaps.total
  write('합계', left, TOTAL, '600 18px', colors.text)
  write(total, right, TOTAL, '700 44px', colors.text)
  y += TOTAL + gaps.fees
  for (const { label, value } of fees) {
    write(label, left, FEE, '400 16px', colors.muted)
    write(value, right, FEE, '700 18px', colors.accent)
    y += FEE
  }
  y += gaps.feesEnd
  drawLine()
  y += gaps.notes
  for (const note of notes) {
    write(note, left, NOTE, '400 14px', colors.muted)
    y += NOTE
  }
  y += gaps.barcode
  context.fillStyle = colors.text
  let x = left
  for (const width of BARCODE) {
    context.fillRect(x, y, width, sizes.barcode)
    x += width + BARCODE_GAP
  }
  y += sizes.barcode + FOOTER_GAP
  write(genre, left, FOOTER, '700 16px', colors.text)
  write('Gitcredits', right, FOOTER, '700 16px', colors.text)
}

function fit(context: CanvasRenderingContext2D, text: string, max: number): string {
  if (context.measureText(text).width <= max) {
    return text
  }
  const letters = [...text]
  while (letters.length > 0 && context.measureText(`${letters.join('')}…`).width > max) {
    letters.pop()
  }
  return `${letters.join('').trimEnd()}…`
}
