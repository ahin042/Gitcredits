import type { ComponentType } from 'react'
import { CameraIcon } from '../icons/CameraIcon.tsx'
import { CoffeeIcon } from '../icons/CoffeeIcon.tsx'
import { ExtraIcon } from '../icons/ExtraIcon.tsx'
import type { IconProps } from '../icons/Icon.tsx'
import { LeadIcon } from '../icons/LeadIcon.tsx'
import { SpecialIcon } from '../icons/SpecialIcon.tsx'
import { StuntIcon } from '../icons/StuntIcon.tsx'
import { SupportingIcon } from '../icons/SupportingIcon.tsx'
import './HeroCredits.css'

interface HeroCredit {
  icon: ComponentType<IconProps>
  role: string
  name: string
  detail?: string
}

const CREDITS: HeroCredit[] = [
  { icon: CameraIcon, role: '제작', name: '우리 팀' },
  { icon: LeadIcon, role: '주연', name: '팀원 1', detail: '커밋 151회' },
  { icon: SupportingIcon, role: '조연', name: '팀원 2', detail: '커밋 48회' },
  { icon: SpecialIcon, role: '특별출연', name: '팀원 3', detail: 'README 오타 수정' },
  { icon: ExtraIcon, role: '엑스트라', name: '팀원 4', detail: '마지막 날 등장' },
  { icon: StuntIcon, role: '스턴트', name: '팀원 1', detail: '새벽 3시 배포' },
  { icon: CoffeeIcon, role: '커피 협찬', name: '편의점' },
]

// 어떤 결과가 나오는지 보여주는 예시 크레딧. 꾸미는 그림이라 화면 낭독기는 읽지 않는다
export function HeroCredits() {
  return (
    <div className="hero-credits" data-theme="ink" aria-hidden="true">
      <ul>
        {CREDITS.map(({ icon: HeroIcon, role, name, detail }) => (
          <li key={role}>
            <span className="hero-role">
              <HeroIcon />
              {role}
            </span>
            <span className="hero-name">
              {name}
              {detail && <small>{detail}</small>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
