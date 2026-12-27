import type { ComponentType } from 'react'
import type { CastMember, Credits, Role } from '../api/types.ts'
import { ExtraIcon } from '../icons/ExtraIcon.tsx'
import { HideNameIcon } from '../icons/HideNameIcon.tsx'
import type { IconProps } from '../icons/Icon.tsx'
import { LeadIcon } from '../icons/LeadIcon.tsx'
import { SpecialIcon } from '../icons/SpecialIcon.tsx'
import { StuntIcon } from '../icons/StuntIcon.tsx'
import { SupportingIcon } from '../icons/SupportingIcon.tsx'
import { count, percent, shorten } from '../text/format.ts'

export const ROLE_LABELS: Record<Role, string> = {
  LEAD: '주연',
  CO_LEAD: '공동 주연',
  TWIST_LEAD: '반전 주연',
  SUPPORTING: '조연',
  SPECIAL: '특별출연',
  EXTRA: '엑스트라',
  SURVIVOR: '생존자',
  MISSING: '실종',
}

export const ROLE_ICONS: Record<Role, ComponentType<IconProps>> = {
  LEAD: LeadIcon,
  CO_LEAD: LeadIcon,
  TWIST_LEAD: LeadIcon,
  SUPPORTING: SupportingIcon,
  SPECIAL: SpecialIcon,
  EXTRA: ExtraIcon,
  SURVIVOR: StuntIcon,
  MISSING: HideNameIcon,
}

const MAX_REPOSITORIES = 3
const MAX_REPOSITORY_NAME = 20

// 저장소가 하나면 모두 같은 곳이라 이름 대신 전체에서 차지하는 분량을 쓴다
export function castDetail(member: CastMember, credits: Credits): string {
  const commits = `커밋 ${count(member.count)}회`
  if (credits.repositories.length === 1) {
    return `${commits}, 전체의 ${percent(member.share)}`
  }
  const names = member.repositories
    .slice(0, MAX_REPOSITORIES)
    .map(({ name }) => shorten(name, MAX_REPOSITORY_NAME))
  if (names.length === 1) {
    return `${commits}, ${names[0]}`
  }
  const counted = names.map((name, index) => `${name} ${count(member.repositories[index].count)}`)
  const rest = member.repositories.length - names.length
  return `${commits}, ${counted.join(', ')}${rest > 0 ? ` 외 ${rest}곳` : ''}`
}
