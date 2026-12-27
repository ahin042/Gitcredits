// 날짜는 모두 YYYY-MM-DD, share와 퍼센트 값은 70.6이 70.6%다

// 조직 전체를 볼 때는 repository가 null이다
export interface CreditsTarget {
  owner: string
  repository: string | null
}

export type Genre =
  | 'OPEN_ENDING'
  | 'TWIST_THRILLER'
  | 'DISASTER'
  | 'HORROR'
  | 'ONE_MAN_SHOW'
  | 'BUDDY'
  | 'ENSEMBLE'
  | 'OMNIBUS'

export type Role =
  | 'LEAD'
  | 'CO_LEAD'
  | 'TWIST_LEAD'
  | 'SUPPORTING'
  | 'SPECIAL'
  | 'EXTRA'
  | 'SURVIVOR'
  | 'MISSING'

export type TwistType =
  | 'TWO_DID_ALL'
  | 'SMALL_GAP'
  | 'LAST_WEEK'
  | 'DAWN'
  | 'SILENCE'
  | 'LATECOMER'
  | 'BUSIEST_DAY'
  | 'ONE_DAY'
  | 'SOLO_REPOSITORY'
  | 'LAST_NAME'

export interface RepositoryCount {
  name: string
  count: number
}

export interface CastMember {
  name: string
  role: Role
  count: number
  share: number
  repositories: RepositoryCount[]
  // Credits의 periods와 같은 순서의 커밋 수
  counts: number[]
}

export interface TwistBar {
  label: string
  count: number
  highlighted: boolean
}

// 저장소의 전체 커밋(total) 가운데 반전의 주인공이 한 커밋(count). members는 그 저장소에 커밋한 사람 수다
export interface RepositoryBar {
  name: string
  total: number
  count: number
  members: number
  share: number
}

// member와 day는 그 반전에 쓰지 않으면 null이다
export interface Twist {
  type: TwistType
  value: number
  member: string | null
  day: string | null
  bars: TwistBar[]
  repositories: RepositoryBar[]
}

export interface Credits extends CreditsTarget {
  repositories: RepositoryCount[]
  // 커밋이 10,000개를 넘어 최신 것만 셌는지
  limited: boolean
  genre: Genre
  total: number
  memberCount: number
  from: string
  to: string
  weeks: number
  // 멈춘 뒤의 조용한 기간을 뺀 주
  activeWeeks: number
  // 16주까지는 주별, 넘으면 월별 이름
  periods: string[]
  // 최대 8명. 나머지는 others로 묶고, 모두 보여줬으면 others가 null이다
  cast: CastMember[]
  others: { members: number; count: number; share: number } | null
  busiestDay: { date: string; count: number }
  lastWeekCount: number
  dawnCount: number
  peakHour: number
  twists: Twist[]
}
