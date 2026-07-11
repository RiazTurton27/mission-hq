import { BACKLOG_STAGES } from '../../types'
import { BACKLOG_ITEMS } from '../../fixtures'
import { GuardBadge } from '../status/GuardBadge'
import { useAppStore } from '../../store/useAppStore'

const PRIORITY_DOT: Record<string, string> = {
  critical: 'bg-status-failed',
  high: 'bg-status-blocked',
  medium: 'bg-ink-secondary',
  low: 'bg-ink-tertiary',
}

export function BacklogStageList({ projectId }: { projectId: string }) {
  const cards = useAppStore((s) => s.cards)
  const openCard = useAppStore((s) => s.openCard)
  const items = BACKLOG_ITEMS.filter((i) => i.projectId === projectId)

  return (
    <div className="flex flex-col gap-4 p-4">
      {BACKLOG_STAGES.map((stage) => {
        const stageItems = items.filter((i) => i.workflowState === stage.id)
        if (stageItems.length === 0) return null
        return (
          <div key={stage.id}>
            <div className="mb-1.5 flex items-center gap-2 font-mono text-micro uppercase tracking-wide text-ink-tertiary">
              <span>{stage.label}</span>
              <span className="text-ink-tertiary/60">{stageItems.length}</span>
            </div>
            <div className="flex flex-col gap-1">
              {stageItems.map((item) => {
                const boardCard = cards.find((c) => c.backlogItemId === item.id)
                return (
                  <button
                    key={item.id}
                    disabled={!boardCard}
                    onClick={() => boardCard && openCard(boardCard.id)}
                    className={`flex items-center gap-3 rounded-chip border border-hairline bg-elevated px-3 py-2 text-left text-sm ${
                      boardCard ? 'hover:border-hairline-strong' : 'opacity-70'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[item.priority]}`} />
                    <span className="min-w-0 flex-1 truncate text-ink-primary">{item.title}</span>
                    <span className="shrink-0 font-mono text-micro text-ink-tertiary">{item.itemType.replace('_', ' ')}</span>
                    <GuardBadge status={item.guardStatus} compact />
                    {!boardCard && <span className="shrink-0 font-mono text-micro text-ink-tertiary">not on board</span>}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
