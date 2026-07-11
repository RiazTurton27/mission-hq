import { TerminalView } from './TerminalView'
import type { TerminalSession } from '../../types'

const COLLAPSED_HEIGHT = 36
const EXPANDED_HEIGHT = 340

// Persistent dock, not a tab: stays mounted across every Project Console tab
// so streaming agent/build/audit output keeps flowing while collapsed —
// collapsing only clips it visually, it never unmounts.
export function TerminalDock({
  sessions,
  activeSessionId,
  onSelect,
  expanded,
  onToggle,
  onJump,
  projectId,
}: {
  sessions: TerminalSession[]
  activeSessionId: string | null
  onSelect: (id: string) => void
  expanded: boolean
  onToggle: () => void
  onJump?: (session: TerminalSession) => void
  projectId?: string
}) {
  const active = sessions.find((s) => s.id === activeSessionId) ?? sessions[0]

  return (
    <div
      className="flex shrink-0 flex-col overflow-hidden border-t border-hairline bg-surface transition-[height] duration-200 ease-out motion-reduce:transition-none"
      style={{ height: expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT }}
    >
      <button
        onClick={onToggle}
        className="flex h-9 shrink-0 items-center gap-2 px-3 text-left hover:bg-elevated"
        aria-expanded={expanded}
      >
        <span className={`font-mono text-micro text-ink-tertiary transition-transform ${expanded ? 'rotate-180' : ''}`}>▴</span>
        <span className="font-mono text-micro uppercase tracking-wide text-ink-secondary">Terminal</span>
        {active && (
          <span className="truncate font-mono text-micro text-ink-tertiary">
            · {active.label}
          </span>
        )}
        <span className="ml-auto font-mono text-micro text-ink-tertiary">{expanded ? 'Collapse' : 'Expand'}</span>
      </button>

      <div className="min-h-0 flex-1">
        {sessions.length === 0 ? (
          <div className="p-4 text-sm text-ink-tertiary">No terminal sessions available.</div>
        ) : (
          <TerminalView sessions={sessions} activeSessionId={activeSessionId} onSelect={onSelect} onJump={onJump} projectId={projectId} />
        )}
      </div>
    </div>
  )
}
