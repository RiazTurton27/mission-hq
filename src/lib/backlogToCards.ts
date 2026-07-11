import { BACKLOG_ITEMS, PROJECT_BY_ID } from '../fixtures'
import type { BoardCardView } from '../types'

// Every Global Backlog item (Portfolio Command Console) that doesn't already
// have a hand-authored board card gets a synthetic one in the Backlog
// column, so the Kanban board and the Global Backlog table always agree on
// what exists — nothing shows up in one and not the other.
export function deriveBacklogOnlyCards(existing: BoardCardView[]): BoardCardView[] {
  const covered = new Set(existing.map((c) => c.backlogItemId))
  return BACKLOG_ITEMS.filter((item) => !covered.has(item.id)).map((item) => ({
    id: `bc-backlog-${item.id}`,
    backlogItemId: item.id,
    projectId: item.projectId,
    projectCode: PROJECT_BY_ID[item.projectId]?.code ?? '—',
    title: item.title,
    points: item.points,
    priority: item.priority,
    tags: item.tags,
    column: 'backlog',
    guardStatus: item.guardStatus,
  }))
}
