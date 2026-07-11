import { Badge } from '../neonblade-ui/badge'
import { PROJECT_COLOR_HEX } from '../../lib/projectColors'
import type { Project } from '../../types'

export function ProjectChip({
  project,
  active,
  onClick,
}: {
  project: Pick<Project, 'code' | 'color'>
  active?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`transition-opacity ${active ? 'opacity-100' : 'opacity-55 hover:opacity-85'}`}
    >
      <Badge color={PROJECT_COLOR_HEX[project.color]} variant="ghost" shape="rectangle" size="sm" dot="solid" glow={active}>
        {project.code}
      </Badge>
    </button>
  )
}
