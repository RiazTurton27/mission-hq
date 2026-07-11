import { useAppStore } from '../../store/useAppStore'
import { PROJECT_BY_ID } from '../../fixtures'

export function DecisionForumQueue() {
  const cards = useAppStore((s) => s.cards)
  const guardAssessments = useAppStore((s) => s.guardAssessments)
  const openCard = useAppStore((s) => s.openCard)

  const escalated = cards.filter((c) => c.guardStatus === 'escalated')

  if (escalated.length === 0) {
    return <div className="p-3 text-sm text-ink-tertiary">No items awaiting a Decision Forum ruling.</div>
  }

  return (
    <div className="flex flex-col gap-2">
      {escalated.map((c) => {
        const project = PROJECT_BY_ID[c.projectId]
        const assessment = guardAssessments[c.backlogItemId]
        return (
          <button
            key={c.id}
            onClick={() => openCard(c.id)}
            className="rounded-panel border border-beacon/30 bg-beacon/[0.06] px-3 py-2.5 text-left hover:border-beacon/50"
          >
            <div className="flex items-center justify-between">
              <span className="truncate text-sm font-medium text-ink-primary">{c.title}</span>
              <span className="shrink-0 font-mono text-micro text-ink-tertiary">{project?.code}</span>
            </div>
            {assessment?.findings.blocking.map((f) => (
              <p key={f} className="mt-1 text-micro text-ink-secondary">
                {f}
              </p>
            ))}
          </button>
        )
      })}
    </div>
  )
}
