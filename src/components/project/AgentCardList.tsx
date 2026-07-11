import { useAppStore } from '../../store/useAppStore'
import { BACKLOG_ITEM_BY_ID } from '../../fixtures'
import type { AgentRunStatus, ModelProvider } from '../../types'

const STATUS_CLASSES: Record<AgentRunStatus, string> = {
  queued: 'text-ink-tertiary bg-elevated border-hairline-strong',
  running: 'text-status-running bg-status-running/10 border-status-running/40',
  paused: 'text-status-stale bg-status-stale/10 border-status-stale/40',
  completed: 'text-status-passed bg-status-passed/10 border-status-passed/40',
  failed: 'text-status-failed bg-status-failed/10 border-status-failed/40',
}

const PROVIDER_LABEL: Record<ModelProvider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google',
  local: 'Local',
  custom: 'Custom',
}

export function AgentCardList({ projectId, onOpenTerminal }: { projectId: string; onOpenTerminal: (runId: string) => void }) {
  const agentRuns = useAppStore((s) => s.agentRuns)
  const runs = agentRuns.filter((r) => r.projectId === projectId)

  if (runs.length === 0) {
    return <div className="p-4 text-sm text-ink-tertiary">No agent runs for this project yet.</div>
  }

  return (
    <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
      {runs.map((run) => {
        const item = run.backlogItemId ? BACKLOG_ITEM_BY_ID[run.backlogItemId] : undefined
        return (
          <div key={run.id} className="rounded-panel border border-hairline bg-elevated p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className={`rounded-chip border px-1.5 py-0.5 font-mono text-micro ${STATUS_CLASSES[run.status]}`}>{run.status}</span>
              <span className="font-mono text-micro text-ink-tertiary">{run.agentType}</span>
            </div>
            <div className="mb-1 truncate text-sm text-ink-primary">{item?.title ?? 'Unlinked run'}</div>
            <div className="mb-2 flex items-center gap-1.5 font-mono text-micro text-ink-tertiary">
              <span className="rounded-chip bg-void px-1.5 py-0.5">{PROVIDER_LABEL[run.provider]}</span>
              <span>{run.model}</span>
            </div>
            <div className="mb-2 flex items-center justify-between font-mono text-micro text-ink-tertiary">
              <span>{run.runMode}</span>
              <span>
                ${run.estCostUsd.toFixed(2)} · {(run.estTokens / 1000).toFixed(0)}k tok
              </span>
            </div>
            <button
              onClick={() => onOpenTerminal(run.id)}
              className="w-full rounded-chip border border-hairline px-2 py-1 text-micro font-mono text-ink-secondary hover:border-beacon/40 hover:text-beacon"
            >
              Open terminal →
            </button>
          </div>
        )
      })}
    </div>
  )
}
