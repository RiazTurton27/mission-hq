import { useAppStore } from '../../store/useAppStore'
import { PROJECT_BY_ID } from '../../fixtures'
import { GuardBadge } from '../status/GuardBadge'

export function TriageQueue() {
  const cards = useAppStore((s) => s.cards)
  const openCard = useAppStore((s) => s.openCard)

  const blocked = cards.filter((c) => c.guardStatus === 'blocking' || c.guardStatus === 'escalated' || c.gate?.status === 'blocked' || c.gate?.status === 'failed')

  if (blocked.length === 0) {
    return <div className="p-3 text-sm text-ink-tertiary">Nothing in triage — no blocked items right now.</div>
  }

  return (
    <div className="flex flex-col gap-1.5">
      {blocked.map((c) => {
        const project = PROJECT_BY_ID[c.projectId]
        const reason = c.gate?.summary ?? (c.guardStatus === 'escalated' ? 'Escalated to Decision Forum.' : 'Blocked by Work Item Guard.')
        return (
          <button
            key={c.id}
            onClick={() => openCard(c.id)}
            className="flex items-start gap-2 rounded-chip border border-status-blocked/30 bg-status-blocked/[0.06] px-3 py-2 text-left hover:border-status-blocked/50"
          >
            <GuardBadge status={c.guardStatus} compact />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-ink-primary">{c.title}</span>
              <span className="block truncate text-micro text-ink-tertiary">
                {project?.code} · {reason}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
