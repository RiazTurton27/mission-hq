import { useAppStore } from '../../store/useAppStore'
import { ROLES } from '../../types'

export function RoleSwitcher() {
  const role = useAppStore((s) => s.role)
  const setRole = useAppStore((s) => s.setRole)

  return (
    <label className="flex items-center gap-2">
      <span className="hidden font-mono text-micro uppercase tracking-wide text-ink-tertiary sm:inline">Role</span>
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as typeof role)}
        className="rounded-chip border border-hairline bg-elevated px-2 py-1 text-sm text-ink-primary outline-none focus:border-beacon"
      >
        {ROLES.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </select>
    </label>
  )
}
