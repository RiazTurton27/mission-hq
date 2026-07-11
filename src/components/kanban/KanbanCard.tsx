import { PROJECT_COLOR_CLASSES } from '../../lib/projectColors'
import { PROJECT_BY_ID } from '../../fixtures'
import { GateBadge } from '../status/GateBadge'
import { GuardBadge } from '../status/GuardBadge'
import type { BoardCardView, Priority } from '../../types'

const PRIORITY_CLASSES: Record<Priority, string> = {
  critical: 'text-status-failed',
  high: 'text-status-blocked',
  medium: 'text-ink-secondary',
  low: 'text-ink-tertiary',
}

export function KanbanCard({
  card,
  pending,
  ghosted,
  onPointerDown,
}: {
  card: BoardCardView
  pending?: boolean
  ghosted?: boolean
  onPointerDown?: (e: React.PointerEvent) => void
}) {
  const project = PROJECT_BY_ID[card.projectId]
  const projectColor = project ? PROJECT_COLOR_CLASSES[project.color] : null

  return (
    <div
      onPointerDown={onPointerDown}
      data-card-id={card.id}
      className={`select-none rounded-panel border bg-elevated p-2.5 text-sm transition-opacity motion-reduce:transition-none ${
        ghosted ? 'opacity-30' : pending ? 'opacity-60' : 'opacity-100 hover:border-hairline-strong'
      } ${card.guardStatus === 'escalated' ? 'border-beacon/40' : 'border-hairline'} cursor-grab active:cursor-grabbing`}
      style={{ touchAction: 'none' }}
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        {projectColor && (
          <span className={`rounded-chip border px-1 py-0.5 font-mono text-micro ${projectColor.text} ${projectColor.border} ${projectColor.bg}`}>
            {card.projectCode}
          </span>
        )}
        <span className={`font-mono text-micro uppercase ${PRIORITY_CLASSES[card.priority]}`}>{card.priority}</span>
        {typeof card.points === 'number' && <span className="ml-auto font-mono text-micro text-ink-tertiary">{card.points} pt</span>}
      </div>

      <div className="mb-1.5 leading-snug text-ink-primary">{card.title}</div>

      {card.tags.length > 0 && (
        <div className="mb-1.5 flex flex-wrap gap-1">
          {card.tags.slice(0, 3).map((t) => (
            <span key={t} className="truncate rounded-chip bg-void px-1.5 py-0.5 font-mono text-micro text-ink-tertiary">
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <GuardBadge status={card.guardStatus} compact />
        {card.gate && <GateBadge status={card.gate.status} size="xs" />}
      </div>
      {card.gate && (
        <div className="mt-1 flex items-center justify-between gap-2 font-mono text-micro text-ink-tertiary">
          <span className="min-w-0 truncate" title={card.gate.gateName}>
            {card.gate.gateName}
          </span>
          <span className="shrink-0">{card.gate.status === 'unknown' ? 'no run yet' : freshness(card.gate.lastRunAt)}</span>
        </div>
      )}
      {pending && <div className="mt-1.5 font-mono text-micro text-beacon">dispatching…</div>}
    </div>
  )
}

function freshness(iso?: string) {
  if (!iso) return 'never run'
  const ms = Date.now() - new Date(iso).getTime()
  const hrs = Math.floor(ms / 3_600_000)
  if (hrs < 1) return 'just now'
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}
