import { KANBAN_COLUMNS } from '../types'
import type { BacklogItem, BoardCardView, CommandResult, KanbanColumnId } from '../types'

export function columnIndex(id: KanbanColumnId) {
  return KANBAN_COLUMNS.findIndex((c) => c.id === id)
}

// The single source of truth for "can this card move to this column right
// now, and why not if not." Used both to decide the real command result and
// to pre-render disabled "Move to Column" buttons with a tooltip reason —
// so the UI never promises a move the command spine would then reject.
export function evaluateMoveCard(card: BoardCardView, item: BacklogItem | undefined, toColumn: KanbanColumnId): CommandResult {
  const fromIdx = columnIndex(card.column)
  const toIdx = columnIndex(toColumn)

  if (toIdx === fromIdx) return { status: 'allowed' }
  if (toIdx < fromIdx) return { status: 'allowed' }

  if (card.guardStatus === 'blocking' || card.guardStatus === 'escalated') {
    return {
      status: 'blocked',
      reason:
        card.guardStatus === 'escalated'
          ? 'Work item is escalated to the Decision Forum — a named human decision is required before it can advance.'
          : 'Work Item Guard is blocking this item. Resolve the blocking finding or file a Human Decision Record override.',
      route: 'guard',
    }
  }

  if (card.column === 'stories' && item?.itemType === 'user_story' && !item.acceptanceCriteria?.length) {
    return {
      status: 'blocked',
      reason: 'Story has no acceptance criteria yet — required before it can be allocated to an implementation agent.',
      route: 'card',
    }
  }

  if (card.gate && (card.gate.status === 'blocked' || card.gate.status === 'failed')) {
    return { status: 'blocked', reason: card.gate.summary ?? `${card.gate.gateName} is ${card.gate.status}.`, route: 'gate' }
  }

  if (card.gate && (card.gate.status === 'running' || card.gate.status === 'stale' || card.gate.status === 'unknown')) {
    return {
      status: 'blocked',
      reason: `${card.gate.gateName} has not reported a passing result yet (currently ${card.gate.status}).`,
      route: 'gate',
    }
  }

  return { status: 'allowed' }
}
