import { useState } from 'react'
import { TerminalPane } from './TerminalPane'
import { AuditLogPanel } from '../audit/AuditLogPanel'
import { useAppStore } from '../../store/useAppStore'
import type { TerminalSession } from '../../types'

export function TerminalView({
  sessions,
  activeSessionId,
  onSelect,
  onJump,
  projectId,
}: {
  sessions: TerminalSession[]
  activeSessionId: string | null
  onSelect: (id: string) => void
  onJump?: (session: TerminalSession) => void
  projectId?: string
}) {
  const agentRuns = useAppStore((s) => s.agentRuns)
  const [pausedIds, setPausedIds] = useState<Set<string>>(new Set())

  const active = sessions.find((s) => s.id === activeSessionId) ?? sessions[0]
  if (!active) return <div className="p-4 text-sm text-ink-tertiary">No terminal sessions available.</div>

  const run = active.kind === 'agent' ? agentRuns.find((r) => r.id === active.linkedId) : undefined
  const isPaused = pausedIds.has(active.id)

  function togglePause() {
    setPausedIds((prev) => {
      const next = new Set(prev)
      if (next.has(active.id)) next.delete(active.id)
      else next.add(active.id)
      return next
    })
  }

  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`rounded-chip border px-2 py-1 font-mono text-micro ${
              s.id === active.id ? 'border-beacon/40 bg-beacon/15 text-beacon' : 'border-hairline text-ink-tertiary hover:text-ink-secondary'
            }`}
          >
            {s.kind === 'audit' && '🔒 '}
            {s.label}
          </button>
        ))}
      </div>

      <div className="mb-2 flex items-center justify-between rounded-chip border border-hairline bg-elevated px-2.5 py-1.5">
        <div className="flex items-center gap-2 font-mono text-micro text-ink-tertiary">
          <span className="uppercase text-ink-secondary">{active.kind.replace('_', ' ')}</span>
          {active.linkedLabel && <span>· linked: {active.linkedLabel}</span>}
          {active.readOnly && <span className="text-status-stale">· read-only</span>}
          {run && (
            <span className="rounded-chip bg-void px-1.5 py-0.5">
              {run.provider}/{run.model}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onJump && (
            <button onClick={() => onJump(active)} className="font-mono text-micro text-beacon hover:underline">
              Jump to card →
            </button>
          )}
          {active.kind === 'agent' && (
            <button
              onClick={togglePause}
              className="rounded-chip border border-hairline px-2 py-0.5 font-mono text-micro text-ink-secondary hover:border-hairline-strong"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1">
        {active.kind === 'audit' ? (
          <AuditLogPanel projectId={projectId} />
        ) : (
          <TerminalPane sessionId={active.id} kind={active.kind} paused={active.readOnly ? false : isPaused} />
        )}
      </div>
    </div>
  )
}
