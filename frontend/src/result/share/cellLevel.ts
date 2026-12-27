// 칸 색의 단계. 0은 커밋이 없는 칸이다
export type CellLevel = 0 | 1 | 2 | 3

const YELLOW_FROM = 10
const INK_FROM = 50

export const LEGEND: { level: CellLevel; label: string }[] = [
  { level: 1, label: `1~${YELLOW_FROM - 1}회` },
  { level: 2, label: `${YELLOW_FROM}~${INK_FROM - 1}회` },
  { level: 3, label: `${INK_FROM}회 이상` },
]

export function cellLevel(commits: number): CellLevel {
  if (commits >= INK_FROM) {
    return 3
  }
  if (commits >= YELLOW_FROM) {
    return 2
  }
  return commits > 0 ? 1 : 0
}
