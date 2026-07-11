import { useAppStore } from '../../store/useAppStore'

const OUTCOME_CLASSES: Record<string, string> = {
  allowed: 'text-status-passed',
  blocked: 'text-status-blocked',
  info: 'text-ink-tertiary',
}

export function AuditLogPanel({ projectId }: { projectId?: string }) {
  const auditLog = useAppStore((s) => s.auditLog)
  const events = projectId ? auditLog.filter((e) => e.projectId === projectId) : auditLog

  if (events.length === 0) {
    return <div className="p-4 text-sm text-ink-tertiary">No audit events yet.</div>
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto rounded-panel border border-hairline bg-void p-2 font-mono text-micro">
      {events.map((e) => (
        <div key={e.id} className="flex items-start gap-2 border-b border-hairline/60 px-1.5 py-1.5 last:border-0">
          <span className="shrink-0 text-ink-tertiary">{new Date(e.timestamp).toLocaleTimeString()}</span>
          <span className="shrink-0 uppercase text-ink-tertiary">{e.kind}</span>
          <span className={`shrink-0 uppercase ${OUTCOME_CLASSES[e.outcome]}`}>{e.outcome}</span>
          <span className="min-w-0 flex-1 text-ink-secondary">
            <span className="text-ink-primary">{e.actor}</span> — {e.summary}
            {e.detail && <span className="block text-ink-tertiary">{e.detail}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}
