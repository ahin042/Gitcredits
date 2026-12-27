export function count(value: number): string {
  return value.toLocaleString('ko-KR')
}

// 70.56을 70.6%로 쓴다. 0과 100은 소수 없이 쓴다
export function percent(value: number): string {
  if (value === 0 || value === 100) {
    return `${value}%`
  }
  // 커밋이 있는데 0.0%로, 전부가 아닌데 100.0%로 보이지 않게 한다
  const digits = value < 0.05 ? 2 : 1
  return `${Math.min(value, 99.9).toFixed(digits)}%`
}

export function monthDay(date: string): string {
  return `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`
}

// 긴 이름은 뒤를 …로 줄여 max 글자에 맞춘다
export function shorten(text: string, max: number): string {
  const letters = [...text]
  return letters.length <= max ? text : `${letters.slice(0, max - 1).join('').trimEnd()}…`
}
