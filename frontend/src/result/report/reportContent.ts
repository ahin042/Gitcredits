import type { Credits, Genre } from '../../api/types.ts'
import { count, monthDay, percent, shorten } from '../../text/format.ts'
import { LIMITED_NOTE } from '../limitedNote.ts'
import { latecomerOf } from '../title/titleContent.ts'

export interface ReportContent {
  genre: string
  lines: [string, string]
  facts: { label: string; value: string }[]
}

export const GENRE_LABELS: Record<Genre, string> = {
  OPEN_ENDING: '열린 결말',
  TWIST_THRILLER: '반전 스릴러',
  DISASTER: '재난 영화',
  HORROR: '공포 영화',
  ONE_MAN_SHOW: '원맨쇼',
  BUDDY: '버디 무비',
  ENSEMBLE: '앙상블',
  OMNIBUS: '옴니버스',
}

const MAX_REPOSITORY = 14
// 한 저장소가 한 사람의 커밋에서 이보다 적으면 잠깐 나온 것으로 본다
const BRIEF_PERCENT = 10

export function reportNote({ limited }: Credits): string {
  const note = '커밋 수만 센 결과입니다. 기획, 디자인, 발표는 들어 있지 않습니다.'
  return limited ? `${note} ${LIMITED_NOTE}` : note
}

export function reportContent(credits: Credits): ReportContent {
  return { genre: GENRE_LABELS[credits.genre], ...messageOf(credits) }
}

function messageOf(credits: Credits): Pick<ReportContent, 'lines' | 'facts'> {
  const { cast, weeks, activeWeeks, twists } = credits
  const members = { label: '출연진', value: `${count(credits.memberCount)}명` }
  const period = { label: '촬영 기간', value: `${weeks}주` }
  switch (credits.genre) {
    case 'ONE_MAN_SHOW':
      return {
        lines: oneManShowLines(credits),
        facts: [{ label: '주연 분량', value: percent(cast[0].share) }, members, period],
      }
    case 'BUDDY':
      return {
        lines: ['둘이 찍고, 둘이 고치고,', '둘만 지쳤습니다'],
        facts: [{ label: '두 주연의 분량', value: percent(twists[0].value) }, members, period],
      }
    case 'ENSEMBLE':
      return {
        lines: ['아무도 안 빠졌습니다.', '이런 팀은 정말 드뭅니다'],
        facts: [{ label: '1등과 꼴등 차이', value: `${percent(twists[0].value)}p` }, members, period],
      }
    case 'DISASTER':
      return {
        lines: [`${weeks - 1}주 동안 평화로웠고,`, '마지막 주에 다 터졌습니다'],
        facts: [
          { label: '마지막 주 커밋', value: `${count(credits.lastWeekCount)}회` },
          { label: '생존자', value: members.value },
          { label: '평화로웠던 기간', value: `${weeks - 1}주` },
        ],
      }
    case 'HORROR':
      return {
        lines: ['해가 지면 커밋이 시작되고,', '해가 뜨면 조용해집니다'],
        facts: [
          { label: '새벽 커밋', value: `${count(credits.dawnCount)}회` },
          { label: '가장 많은 시각', value: hourName(credits.peakHour) },
          period,
        ],
      }
    case 'OPEN_ENDING':
      return {
        lines: ['속편 계획은', '아직 없습니다'],
        facts: [
          { label: '마지막 커밋', value: `${activeWeeks}주차` },
          { label: '조용한 기간', value: `${weeks - activeWeeks}주` },
          { label: '남은 할 일', value: '확인 불가' },
        ],
      }
    case 'TWIST_THRILLER': {
      const { member, absent, unit } = latecomerOf(credits)
      const label = credits.periods[absent]
      return {
        lines: [`${absent}${unit} 동안 안 보이던 사람이`, '마지막에 다 해결했습니다'],
        facts: [
          { label: '반전 주연 분량', value: percent(member.share) },
          { label: `등장한 ${unit}`, value: unit === '주' ? `${label}차` : label },
          period,
        ],
      }
    }
    case 'OMNIBUS':
      return {
        lines: ['주인공은 자꾸 바뀌었지만,', '끝까지 찍었습니다'],
        facts: [
          {
            label: '가장 바빴던 하루',
            value: `${monthDay(credits.busiestDay.date)}, ${count(credits.busiestDay.count)}회`,
          },
          members,
          period,
        ],
      }
  }
}

// 여러 저장소를 오간 주연은 저장소 이름을 쓴다
function oneManShowLines({ cast }: Credits): [string, string] {
  const [first, second, third] = cast[0].repositories
  if (!third) {
    return ['혼자 찍고, 혼자 연기하고,', '혼자 편집했습니다']
  }
  const [firstName, secondName, thirdName] = [first, second, third].map(({ name }) => shorten(name, MAX_REPOSITORY))
  const brief = third.count * 100 < cast[0].count * BRIEF_PERCENT
  return [`${firstName}도, ${secondName}도 찍고,`, `${thirdName}에도 ${brief ? '잠깐 ' : ''}나왔습니다`]
}

export function hourName(hour: number): string {
  if (hour === 0 || hour === 12) {
    return hour === 0 ? '밤 12시' : '낮 12시'
  }
  if (hour < 12) {
    return `${hour < 6 ? '새벽' : '오전'} ${hour}시`
  }
  return `${hour < 18 ? '오후' : hour < 21 ? '저녁' : '밤'} ${hour - 12}시`
}
