import type { ReactNode } from 'react'
import type { KanbanColumnId } from '../../types'
import { KANBAN_COLUMNS } from '../../types'

export function KanbanColumn({
  columnId,
  cardCount,
  pointTotal,
  highlighted,
  onQuickAdd,
  children,
}: {
  columnId: KanbanColumnId
  cardCount: number
  pointTotal: number
  highlighted: boolean
  onQuickAdd: () => void
  children: ReactNode
}) {
  const def = KANBAN_COLUMNS.find((c) => c.id === columnId)!

  return (
    <div
      data-kanban-column={columnId}
      className={`flex h-full w-72 shrink-0 flex-col rounded-panel border transition-colors motion-reduce:transition-none ${
        highlighted ? 'border-beacon bg-beacon/[0.06]' : 'border-hairline bg-surface'
      }`}
    >
      <div className="border-b border-hairline px-3 py-2.5">
        <div className="flex items-baseline justify-between">
          <span className="font-display text-sm font-semibold text-ink-primary">{def.label}</span>
          <span className="font-mono text-micro text-ink-tertiary">
            {cardCount} · {pointTotal}pt
          </span>
        </div>
        <div className="mt-0.5 flex items-center justify-between">
          <span className="truncate font-mono text-micro text-ink-tertiary" title={def.meaning}>
            {def.sublabel}
          </span>
          <button
            onClick={onQuickAdd}
            className="shrink-0 rounded-chip px-1.5 text-ink-tertiary hover:bg-elevated hover:text-ink-primary"
            aria-label={`Quick add to ${def.label}`}
            title="Quick add"
          >
            +
          </button>
        </div>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-2">{children}</div>
    </div>
  )
}
