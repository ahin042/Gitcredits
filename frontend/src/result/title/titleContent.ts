import type { CastMember, Credits, Genre } from '../../api/types.ts'
import { count, shorten } from '../../text/format.ts'

export type TitleTheme = 'white' | 'ink' | 'yellow'

export interface TitleContent {
  heading: string
  lines: [string, string]
  detail: string
}

const TITLE_THEMES: Record<Genre, TitleTheme> = {
  OPEN_ENDING: 'white',
  TWIST_THRILLER: 'yellow',
  DISASTER: 'ink',
  HORROR: 'ink',
  ONE_MAN_SHOW: 'yellow',
  BUDDY: 'yellow',
  ENSEMBLE: 'white',
  OMNIBUS: 'white',
}

const MAX_NAME = 30

export function titleThemeOf(genre: Genre): TitleTheme {
  return TITLE_THEMES[genre]
}

export function titleContent(credits: Credits): TitleContent {
  const name = shorten(credits.repository ?? credits.owner, MAX_NAME)
  return { heading: `${name}, ${credits.weeks}주간의 기록`, ...messageOf(credits) }
}

// 이름을 가려도 문장이 그대로이도록 팀원 이름은 쓰지 않는다
function messageOf(credits: Credits): Pick<TitleContent, 'lines' | 'detail'> {
  const { genre, memberCount, weeks, activeWeeks, lastWeekCount, dawnCount } = credits
  const total = count(credits.total)
  const alone = memberCount === 1
  switch (genre) {
    case 'ONE_MAN_SHOW':
      return alone
        ? { lines: ['주연 1명', '관객 0명'], detail: `커밋 ${total}회를 혼자 했습니다.` }
        : {
            lines: ['주연 1명', `나머지 ${count(memberCount - 1)}명`],
            detail: `커밋 ${total}회 중 ${count(sumOfTop(credits, 1))}회를 한 사람이 했습니다.`,
          }
    case 'BUDDY':
      return {
        lines: ['주연 2명', `관객 ${count(memberCount - 2)}명`],
        detail:
          memberCount === 2
            ? `커밋 ${total}회를 두 사람이 나눠 했습니다.`
            : `커밋 ${total}회 중 ${count(sumOfTop(credits, 2))}회를 두 사람이 했습니다.`,
      }
    case 'ENSEMBLE':
      return {
        lines: ['전원', '주연입니다'],
        detail: `커밋 ${total}회를 ${count(memberCount)}명이 거의 똑같이 나눴습니다.`,
      }
    case 'DISASTER':
      return {
        lines: [`평화로운 ${weeks - 1}주`, '지옥의 1주'],
        detail: `커밋 ${total}회 중 ${count(lastWeekCount)}회가 마지막 주에 몰렸습니다.`,
      }
    case 'HORROR':
      return {
        lines: ['해가 지면', '시작됩니다'],
        detail: `커밋 ${total}회 중 ${count(dawnCount)}회가 새벽 2시에서 5시 사이였습니다.`,
      }
    case 'OPEN_ENDING':
      return {
        lines: [`${activeWeeks}주 만에`, '촬영 중단'],
        detail: `커밋 ${total}회를 남기고 ${alone ? '' : '모두 '}사라졌습니다.`,
      }
    case 'TWIST_THRILLER':
      return { lines: ['범인은', '마지막에 온다'], detail: latecomerDetail(credits) }
    case 'OMNIBUS':
      return {
        lines: ['주인공이', '자꾸 바뀝니다'],
        detail: `커밋 ${total}회를 ${count(memberCount)}명이 나눠 했습니다.`,
      }
  }
}

function sumOfTop({ cast }: Credits, members: number): number {
  return cast.slice(0, members).reduce((sum, member) => sum + member.count, 0)
}

// 분량이 40% 이상이라 늘 화면에 보이는 8명 안에 있다. absent는 처음 나타나기 전까지 비어 있던 칸 수다
export function latecomerOf({ cast, periods }: Credits): { member: CastMember; absent: number; unit: '주' | '달' } {
  const member = cast.find(({ role }) => role === 'TWIST_LEAD') ?? cast[0]
  return {
    member,
    absent: member.counts.findIndex((commits) => commits > 0),
    unit: periods[0].endsWith('월') ? '달' : '주',
  }
}

function latecomerDetail(credits: Credits): string {
  const { member, absent, unit } = latecomerOf(credits)
  return `${absent}${unit} 동안 없던 사람이 ${count(member.count)}회를 커밋했습니다.`
}

// 자간을 줄인 굵은 글자의 폭(em). 넘치지 않는 글자 크기를 CSS에서 계산할 때 쓴다
function widthOf(character: string): number {
  if (/[ ,.]/.test(character)) {
    return 0.22
  }
  if (character === '%') {
    return 0.95
  }
  return /\d/.test(character) ? 0.57 : 0.86
}

export function titleWidth(lines: string[]): number {
  return Math.max(...lines.map((line) => [...line].reduce((sum, one) => sum + widthOf(one), 0)))
}
