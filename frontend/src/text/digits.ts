// 1,234회를 굴러가는 숫자 1,234와 단위 회로 나눈다
export function splitNumber(text: string): { figures: string; unit: string } {
  const [figures] = /^[\d.,]*/.exec(text) ?? ['']
  return { figures, unit: text.slice(figures.length) }
}

// 0에서 시작해 한 바퀴를 돌고 digit에서 멈출 때까지 지나가는 숫자
export function digitStrip(digit: number): number[] {
  return Array.from({ length: 11 + digit }, (_, index) => index % 10)
}
