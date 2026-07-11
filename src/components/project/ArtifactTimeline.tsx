import { ARTIFACTS } from '../../fixtures'

const STATUS_CLASSES: Record<string, string> = {
  latest_valid: 'text-status-passed bg-status-passed/10 border-status-passed/40',
  superseded: 'text-ink-tertiary bg-elevated border-hairline-strong',
  stale: 'text-status-stale bg-status-stale/10 border-status-stale/40',
  missing: 'text-status-failed bg-status-failed/10 border-status-failed/40',
}

export function ArtifactTimeline({ projectId }: { projectId: string }) {
  const artifacts = [...ARTIFACTS]
    .filter((a) => a.projectId === projectId)
    .sort((a, b) => a.producedAt.localeCompare(b.producedAt))

  if (artifacts.length === 0) {
    return <div className="p-4 text-sm text-ink-tertiary">No artifacts produced yet.</div>
  }

  return (
    <div className="flex flex-col gap-2 p-4">
      {artifacts.map((a) => (
        <div key={a.id} className="flex items-center gap-3 rounded-chip border border-hairline bg-elevated px-3 py-2">
          <span className="w-28 shrink-0 font-mono text-micro text-ink-tertiary">{a.cesStage}</span>
          <span className="min-w-0 flex-1 truncate text-sm text-ink-primary">{a.title}</span>
          <span className="shrink-0 font-mono text-micro text-ink-tertiary">{a.version}</span>
          <span className={`shrink-0 rounded-chip border px-1.5 py-0.5 font-mono text-micro ${STATUS_CLASSES[a.status]}`}>
            {a.status === 'latest_valid' ? 'latest valid' : a.status}
          </span>
          <span className="w-20 shrink-0 text-right font-mono text-micro text-ink-tertiary">{new Date(a.producedAt).toLocaleDateString()}</span>
        </div>
      ))}
    </div>
  )
}
