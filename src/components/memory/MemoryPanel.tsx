import { useMemo, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { MemoryGraph } from './MemoryGraph'
import { canPerform } from '../../lib/permissions'
import { BACKLOG_ITEM_BY_ID } from '../../fixtures'
import type { MemoryNode, MemoryReviewStatus } from '../../types'

const REVIEW_CLASSES: Record<MemoryReviewStatus, string> = {
  draft: 'text-ink-tertiary bg-elevated border-hairline-strong',
  reviewed: 'text-status-stale bg-status-stale/10 border-status-stale/40',
  promoted: 'text-status-passed bg-status-passed/10 border-status-passed/40',
}

export function MemoryPanel({ projectId }: { projectId?: string }) {
  const role = useAppStore((s) => s.role)
  const memoryNodes = useAppStore((s) => s.memoryNodes)
  const promoteMemoryNode = useAppStore((s) => s.promoteMemoryNode)

  const [query, setQuery] = useState('')
  const [view, setView] = useState<'list' | 'graph'>('list')
  const [promoteTarget, setPromoteTarget] = useState<MemoryNode | null>(null)

  const scoped = projectId
    ? memoryNodes.filter((m) => m.linkedBacklogItemIds.some((id) => BACKLOG_ITEM_BY_ID[id]?.projectId === projectId))
    : memoryNodes

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return scoped
    return scoped
      .map((m) => {
        const idx = (m.title + ' ' + m.body).toLowerCase().indexOf(q)
        return { m, idx }
      })
      .filter((r) => r.idx >= 0)
      .sort((a, b) => a.idx - b.idx)
      .map((r) => r.m)
  }, [query, scoped])

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search memory (semantic — mock ranking)"
          className="flex-1 rounded-chip border border-hairline bg-void px-3 py-1.5 text-sm text-ink-primary outline-none focus:border-beacon"
        />
        <div className="flex rounded-chip border border-hairline p-0.5">
          <button onClick={() => setView('list')} className={`rounded-chip px-2 py-1 text-micro font-mono ${view === 'list' ? 'bg-beacon/20 text-beacon' : 'text-ink-tertiary'}`}>
            List
          </button>
          <button onClick={() => setView('graph')} className={`rounded-chip px-2 py-1 text-micro font-mono ${view === 'graph' ? 'bg-beacon/20 text-beacon' : 'text-ink-tertiary'}`}>
            Graph
          </button>
        </div>
      </div>

      {view === 'graph' ? (
        <MemoryGraph nodes={results} />
      ) : results.length === 0 ? (
        <p className="text-sm text-ink-tertiary">No memory nodes match.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {results.map((m) => (
            <div key={m.id} className="rounded-panel border border-hairline bg-elevated p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="truncate font-display text-sm font-semibold text-ink-primary">{highlight(m.title, query)}</span>
                <span className={`shrink-0 rounded-chip border px-1.5 py-0.5 font-mono text-micro ${REVIEW_CLASSES[m.reviewStatus]}`}>
                  {m.reviewStatus}
                </span>
              </div>
              <p className="mb-2 text-sm text-ink-secondary">{highlight(m.body, query)}</p>
              <div className="flex flex-wrap items-center gap-2 font-mono text-micro text-ink-tertiary">
                <span className="rounded-chip bg-void px-1.5 py-0.5">{m.source}</span>
                <span>conf. {Math.round(m.confidence * 100)}%</span>
                {m.linkedArtifactIds.length > 0 && <span>{m.linkedArtifactIds.length} artifact(s)</span>}
                {m.linkedBacklogItemIds.length > 0 && <span>{m.linkedBacklogItemIds.length} backlog item(s)</span>}
                {m.reviewStatus !== 'promoted' && canPerform(role, 'promote_memory') && (
                  <button onClick={() => setPromoteTarget(m)} className="ml-auto text-beacon hover:underline">
                    Promote to memory →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {promoteTarget && (
        <PromoteForm node={promoteTarget} onCancel={() => setPromoteTarget(null)} onConfirm={() => {
          promoteMemoryNode(promoteTarget.id)
          setPromoteTarget(null)
        }} />
      )}
    </div>
  )
}

function highlight(text: string, query: string) {
  if (!query.trim()) return text
  const idx = text.toLowerCase().indexOf(query.trim().toLowerCase())
  if (idx < 0) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-sm bg-beacon/30 text-ink-primary">{text.slice(idx, idx + query.trim().length)}</mark>
      {text.slice(idx + query.trim().length)}
    </>
  )
}

function PromoteForm({ node, onCancel, onConfirm }: { node: MemoryNode; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button aria-label="Close" onClick={onCancel} className="absolute inset-0 bg-black/70" />
      <div className="relative w-full max-w-sm rounded-panel border border-hairline bg-elevated p-5 shadow-drawer">
        <h3 className="mb-2 font-display text-sm font-semibold text-ink-primary">Promote to memory</h3>
        <p className="mb-3 text-sm text-ink-secondary">
          "{node.title}" moves from <span className="font-mono">{node.reviewStatus}</span> to <span className="font-mono">promoted</span>.
          Promoted notes are surfaced to agents by default in future runs.
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-chip border border-hairline px-3 py-1.5 text-sm text-ink-secondary hover:border-hairline-strong">
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-chip bg-beacon px-3 py-1.5 text-sm font-medium text-white hover:bg-beacon-dim">
            Confirm promotion
          </button>
        </div>
      </div>
    </div>
  )
}
