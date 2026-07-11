import type { Project } from '../../types'
import { PROJECT_COLOR_CLASSES } from '../../lib/projectColors'

export function OverviewHeader({ project }: { project: Project }) {
  const c = PROJECT_COLOR_CLASSES[project.color]
  return (
    <div className="border-b border-hairline px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${c.dot}`} />
            <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">{project.cesState.replace(/_/g, ' ')}</span>
          </div>
          <h1 className="mt-0.5 font-display text-lg font-semibold text-ink-primary">{project.name}</h1>
        </div>
        <div className="flex gap-4">
          {project.kpis.map((kpi) => (
            <div key={kpi.label} className="text-right">
              <div className="font-display text-lg font-semibold text-ink-primary">{kpi.value}</div>
              <div className="font-mono text-micro text-ink-tertiary">{kpi.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2.5 flex items-center gap-2 rounded-chip border border-beacon/30 bg-beacon/[0.07] px-3 py-1.5">
        <span className="font-mono text-micro uppercase tracking-wide text-beacon">Next allowed action</span>
        <span className="text-sm text-ink-primary">{project.nextAllowedAction}</span>
      </div>
    </div>
  )
}
