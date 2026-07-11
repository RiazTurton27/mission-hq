import { NavLink } from 'react-router-dom'
import { PROJECTS } from '../../fixtures'
import { PROJECT_COLOR_CLASSES } from '../../lib/projectColors'
import { useAppStore } from '../../store/useAppStore'

export function NavSidebar() {
  const setActiveProjectId = useAppStore((s) => s.setActiveProjectId)

  return (
    <nav className="flex h-full w-56 shrink-0 flex-col border-r border-hairline bg-surface">
      <div className="flex items-center gap-2 border-b border-hairline px-4 py-3.5">
        <span className="inline-block h-2 w-2 animate-beacon-pulse rounded-full bg-beacon motion-reduce:animate-none" />
        <span className="font-display text-sm font-semibold tracking-tight text-ink-primary">Mission HQ</span>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        <div className="mb-1 px-2 font-mono text-micro uppercase tracking-wide text-ink-tertiary">Portfolio</div>
        <NavLink
          to="/portfolio"
          onClick={() => setActiveProjectId(null)}
          className={({ isActive }) =>
            `mb-3 flex items-center rounded-chip px-2 py-1.5 text-sm ${
              isActive ? 'bg-beacon/15 text-beacon' : 'text-ink-secondary hover:bg-elevated hover:text-ink-primary'
            }`
          }
        >
          Command Console
        </NavLink>

        <div className="mb-1 px-2 font-mono text-micro uppercase tracking-wide text-ink-tertiary">Projects</div>
        <div className="flex flex-col gap-0.5">
          {PROJECTS.map((p) => {
            const c = PROJECT_COLOR_CLASSES[p.color]
            return (
              <NavLink
                key={p.id}
                to={`/projects/${p.id}`}
                onClick={() => setActiveProjectId(p.id)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-chip px-2 py-1.5 text-sm ${
                    isActive ? `${c.bg} ${c.text}` : 'text-ink-secondary hover:bg-elevated hover:text-ink-primary'
                  }`
                }
              >
                <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                <span className="truncate">{p.name}</span>
              </NavLink>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
