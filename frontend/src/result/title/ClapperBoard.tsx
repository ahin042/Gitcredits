import { ClapperIcon } from '../../icons/ClapperIcon.tsx'
import './ClapperBoard.css'

// 벌어졌다가 딱 소리가 날 듯 닫히는 클래퍼보드
export function ClapperBoard() {
  return (
    <div className="clapper-board">
      <ClapperIcon size={320} />
    </div>
  )
}
