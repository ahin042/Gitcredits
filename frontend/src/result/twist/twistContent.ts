import type { Credits, RepositoryBar, Twist, TwistType } from '../../api/types.ts'
import { count, monthDay, percent, shorten } from '../../text/format.ts'
import { withJosa } from '../../text/josa.ts'
import type { TitleTheme } from '../title/titleContent.ts'

export interface TwistContent {
  lines: [string, string]
  value: string
  // 눌러서 공개할 이름. details의 첫 문장 앞에 붙는다
  hiddenName: string | null
  details: string[]
}

const TWIST_THEMES: Record<TwistType, TitleTheme> = {
  TWO_DID_ALL: 'ink',
  SMALL_GAP: 'yellow',
  LAST_WEEK: 'yellow',
  DAWN: 'ink',
  SILENCE: 'ink',
  LATECOMER: 'white',
  BUSIEST_DAY: 'ink',
  ONE_DAY: 'ink',
  SOLO_REPOSITORY: 'yellow',
  LAST_NAME: 'ink',
}

const MAX_NAME = 14
const MAX_REPOSITORY = 22

export function twistThemeOf(type: TwistType): TitleTheme {
  return TWIST_THEMES[type]
}

export function twistContent(twist: Twist, credits: Credits): TwistContent {
  return { hiddenName: null, ...messageOf(twist, credits) }
}

function messageOf(twist: Twist, credits: Credits): Omit<TwistContent, 'hiddenName'> & Partial<TwistContent> {
  const { value, bars } = twist
  const name = shorten(twist.member ?? '', MAX_NAME)
  switch (twist.type) {
    case 'TWO_DID_ALL': {
      const [first, second] = credits.cast.map((member) => shorten(member.name, MAX_NAME))
      return {
        lines: ['둘이서', '다 했습니다'],
        value: rounded(value),
        details: [`${withJosa(first, '과/와')} ${second}의 분량을 합친 값입니다.`],
      }
    }
    case 'SMALL_GAP': {
      const gap = Math.round((value * credits.total) / 100)
      return {
        lines: ['1등과 꼴등의 차이가', '이것뿐입니다'],
        value: `${rounded(value)}p`,
        details: [gap === 0 ? '커밋 수까지 똑같습니다.' : `커밋 수로는 딱 ${count(gap)}회 차이입니다.`],
      }
    }
    case 'LAST_WEEK':
      return {
        lines: ['마감이 오자', '모두 깨어났습니다'],
        value: rounded(value),
        details: [`${bars[bars.length - 1].label}차 한 주에 올라온 커밋의 비율입니다.`],
      }
    case 'DAWN':
      return {
        lines: ['다들 언제', '자는 걸까요'],
        value: rounded(value),
        details: ['새벽 2시부터 5시 사이에 올라온 커밋입니다.'],
      }
    case 'SILENCE':
      return {
        lines: ['그 뒤로', '아무도 없습니다'],
        value: `${count(value)}회`,
        details: [`마지막 ${credits.weeks - credits.activeWeeks}주 동안 올라온 커밋입니다.`],
      }
    case 'LATECOMER':
      return {
        lines: ['마지막에 나타나', '다 해결했습니다'],
        value: rounded(value),
        details: [`${withJosa(name, '이/가')} ${appearanceOf(twist)} 올린 분량입니다.`],
      }
    case 'BUSIEST_DAY':
      return { lines: ['가장', '바빴던 하루'], ...dayMessage(twist, credits) }
    case 'ONE_DAY':
      return { lines: ['이 많은 걸', '하루에 찍었습니다'], ...dayMessage(twist, credits) }
    case 'SOLO_REPOSITORY':
      return soloMessage(twist, name)
    case 'LAST_NAME': {
      const active = bars.filter((bar) => bar.count > 0).length
      const commits = bars.reduce((sum, bar) => sum + bar.count, 0)
      const unit = isMonth(bars[0].label) ? '달' : '주'
      return {
        lines: ['엔딩 직전에', '이름만 올렸습니다'],
        value: rounded(value),
        hiddenName: twist.member,
        details: [`의 분량입니다. ${bars.length}${unit} 중 ${active}${unit}, 커밋 ${count(commits)}회.`],
      }
    }
  }
}

function dayMessage({ value, day }: Twist, { total }: Credits): Pick<TwistContent, 'value' | 'details'> {
  const share = rounded((100 * value) / total)
  return {
    value: `${count(value)}회`,
    details: [`${monthDay(day ?? '')} 하루에 올라온 커밋입니다. 전체의 ${share}입니다.`],
  }
}

function soloMessage({ value, repositories }: Twist, name: string): Omit<TwistContent, 'hiddenName'> {
  const solo = repositories.find((repository) => repository.share === value) ?? repositories[0]
  const details = [
    solo.count === solo.total
      ? `커밋 ${count(solo.total)}회가 모두 ${name}입니다.`
      : `커밋 ${count(solo.total)}회 중 ${count(solo.count)}회가 ${name}입니다.`,
  ]
  const opposite = oppositeOf(repositories)
  if (opposite) {
    const { name: repository, total, count: own, members } = opposite
    const others = members - (own > 0 ? 1 : 0)
    details.push(
      `${withJosa(shorten(repository, MAX_NAME), '은/는')} 반대로 다른 팀원 ${others}명이 ${count(total)}회 중 ${count(total - own)}회를 했습니다.`,
    )
  }
  return {
    lines: [withJosa(shorten(solo.name, MAX_REPOSITORY), '은/는'), '혼자 찍었습니다'],
    value: rounded(value),
    details,
  }
}

// 다른 팀원이 절반 넘게 한 저장소 가운데 주인공의 분량이 가장 적은 곳
function oppositeOf(repositories: RepositoryBar[]): RepositoryBar | undefined {
  return repositories
    .filter((repository) => repository.share < 50)
    .sort((left, right) => left.share - right.share)[0]
}

// 커밋이 있는 칸이 하나면 그때만, 여럿이면 처음 나온 때부터라고 쓴다
function appearanceOf({ bars }: Twist): string {
  const active = bars.filter((bar) => bar.count > 0)
  const first = active[0].label
  return `${isMonth(first) ? first : `${first}차`}${active.length === 1 ? '에만' : '부터'}`
}

function isMonth(label: string): boolean {
  return label.endsWith('월')
}

// 크게 쓰는 숫자라 90.0%는 90%로 줄인다
function rounded(value: number): string {
  return percent(value).replace('.0%', '%')
}
