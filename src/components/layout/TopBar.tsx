import { useNavigate } from 'react-router-dom'
import { PROJECTS } from '../../fixtures'
import { RoleSwitcher } from './RoleSwitcher'
import { useAppStore } from '../../store/useAppStore'
import { ROLES } from '../../types'

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const activeProjectId = useAppStore((s) => s.activeProjectId)
  const setActiveProjectId = useAppStore((s) => s.setActiveProjectId)
  const role = useAppStore((s) => s.role)
  const navigate = useNavigate()

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-hairline bg-void px-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="min-w-0">
          <div className="truncate font-display text-sm font-semibold text-ink-primary">{title}</div>
          {subtitle && <div className="truncate text-micro text-ink-tertiary">{subtitle}</div>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <select
          value={activeProjectId ?? ''}
          onChange={(e) => {
            const id = e.target.value || null
            setActiveProjectId(id)
            if (id) navigate(`/projects/${id}`)
          }}
          className="rounded-chip border border-hairline bg-elevated px-2 py-1 text-sm text-ink-primary outline-none focus:border-beacon"
        >
          <option value="">All projects</option>
          {PROJECTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code}
            </option>
          ))}
        </select>

        <RoleSwitcher />

        <div className="flex items-center gap-1.5 rounded-chip border border-hairline px-2 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-status-passed" />
          <span className="font-mono text-micro text-ink-secondary">{ROLES.find((r) => r.id === role)?.label}</span>
        </div>
      </div>
    </header>
  )
}
