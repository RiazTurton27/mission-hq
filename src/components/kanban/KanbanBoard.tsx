import { useMemo, useState } from 'react'
import { KANBAN_COLUMNS } from '../../types'
import type { KanbanColumnId } from '../../types'
import { PROJECTS } from '../../fixtures'
import { useAppStore } from '../../store/useAppStore'
import { useCardDrag } from './useCardDrag'
import { KanbanColumn } from './KanbanColumn'
import { KanbanCard } from './KanbanCard'
import { ProjectChip } from '../status/ProjectChip'
import { NewCardModal } from './NewCardModal'

export function KanbanBoard({ defaultProjectId }: { defaultProjectId?: string | null }) {
  const cards = useAppStore((s) => s.cards)
  const pendingCardId = useAppStore((s) => s.pendingCardId)
  const moveCard = useAppStore((s) => s.moveCard)
  const requestHdr = useAppStore((s) => s.requestHdr)
  const openCard = useAppStore((s) => s.openCard)

  const [filterProjectId, setFilterProjectId] = useState<string | null>(defaultProjectId ?? null)
  const [newCardOpen, setNewCardOpen] = useState(false)

  const visibleCards = useMemo(
    () => (filterProjectId ? cards.filter((c) => c.projectId === filterProjectId) : cards),
    [cards, filterProjectId],
  )

  async function handleDrop(cardId: string, _from: KanbanColumnId, to: KanbanColumnId) {
    const result = await moveCard(cardId, to)
    if (result.status === 'blocked' && result.route === 'guard') {
      // offer the operator a path to override rather than leaving them stuck
      requestHdr({ kind: 'move_card', cardId, toColumn: to })
    }
  }

  const { dragState, startDrag } = useCardDrag(handleDrop, (cardId) => openCard(cardId))

  const project = filterProjectId ? PROJECTS.find((p) => p.id === filterProjectId) : null
  const draggedCard = dragState ? cards.find((c) => c.id === dragState.cardId) : null

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setFilterProjectId(null)}
            className={`rounded-chip border px-2 py-1 font-mono text-micro ${
              filterProjectId === null ? 'border-beacon/40 bg-beacon/15 text-beacon' : 'border-hairline text-ink-tertiary hover:text-ink-secondary'
            }`}
          >
            All Projects
          </button>
          {PROJECTS.map((p) => (
            <ProjectChip key={p.id} project={p} active={filterProjectId === p.id} onClick={() => setFilterProjectId(p.id)} />
          ))}
        </div>

        <div className="flex items-center gap-3 font-mono text-micro text-ink-tertiary">
          {project ? (
            <>
              <span>{project.sprintName}</span>
              <span>·</span>
              <span>{project.sprintDaysRemaining}d left</span>
            </>
          ) : (
            <span>All sprints</span>
          )}
          <span>·</span>
          <span>{visibleCards.length} cards</span>
          <button
            onClick={() => setNewCardOpen(true)}
            className="rounded-chip bg-beacon px-2.5 py-1 text-ink-primary text-white hover:bg-beacon-dim"
          >
            + New Card
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-3 overflow-x-auto p-3">
        {KANBAN_COLUMNS.map((col) => {
          const colCards = visibleCards.filter((c) => c.column === col.id)
          const points = colCards.reduce((sum, c) => sum + (c.points ?? 0), 0)
          return (
            <KanbanColumn
              key={col.id}
              columnId={col.id}
              cardCount={colCards.length}
              pointTotal={points}
              highlighted={dragState?.dragging === true && dragState.hoveredColumn === col.id && dragState.fromColumn !== col.id}
              onQuickAdd={() => setNewCardOpen(true)}
            >
              {colCards.length === 0 && (
                <div className="rounded-panel border border-dashed border-hairline p-3 text-center font-mono text-micro text-ink-tertiary">
                  No cards
                </div>
              )}
              {colCards.map((card) => (
                <KanbanCard
                  key={card.id}
                  card={card}
                  pending={pendingCardId === card.id}
                  ghosted={dragState?.dragging === true && dragState.cardId === card.id}
                  onPointerDown={(e) => startDrag(e, card.id, card.column)}
                />
              ))}
            </KanbanColumn>
          )
        })}
      </div>

      {dragState?.dragging && draggedCard && (
        <div
          className="pointer-events-none fixed z-50 rotate-2 opacity-90 shadow-drawer motion-reduce:rotate-0"
          style={{ left: dragState.x - dragState.offsetX, top: dragState.y - dragState.offsetY, width: dragState.width }}
        >
          <KanbanCard card={draggedCard} />
        </div>
      )}

      {newCardOpen && <NewCardModal defaultProjectId={filterProjectId} onClose={() => setNewCardOpen(false)} />}
    </div>
  )
}
