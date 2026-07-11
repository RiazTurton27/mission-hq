import { useState } from 'react'
import { PROJECTS } from '../../fixtures'
import { useAppStore } from '../../store/useAppStore'

export function NewCardModal({ defaultProjectId, onClose }: { defaultProjectId: string | null; onClose: () => void }) {
  const addCard = useAppStore((s) => s.addCard)
  const [title, setTitle] = useState('')
  const [itemType, setItemType] = useState<'user_story' | 'task' | 'bug'>('user_story')
  const [projectId, setProjectId] = useState(defaultProjectId ?? PROJECTS[0].id)
  const [acceptanceCriteria, setAcceptanceCriteria] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    if (!title.trim()) {
      setError('Title is required.')
      return
    }
    setSubmitting(true)
    setError(null)
    const criteria = acceptanceCriteria
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
    const result = await addCard({ title, itemType, projectId, acceptanceCriteria: criteria.length ? criteria : undefined })
    setSubmitting(false)
    if (result.status === 'allowed') {
      onClose()
    } else {
      setError(result.reason)
    }
  }

  const showAcceptanceHint = itemType === 'user_story' && !acceptanceCriteria.trim()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/70" />
      <div className="relative w-full max-w-md rounded-panel border border-hairline bg-elevated p-5 shadow-drawer">
        <h2 className="mb-3 font-display text-base font-semibold text-ink-primary">New card</h2>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="What needs to happen?" autoFocus />
          </label>

          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1">
              <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Type</span>
              <select value={itemType} onChange={(e) => setItemType(e.target.value as typeof itemType)} className={inputClass}>
                <option value="user_story">Story</option>
                <option value="task">Task</option>
                <option value="bug">Bug</option>
              </select>
            </label>
            <label className="flex flex-1 flex-col gap-1">
              <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Project</span>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputClass}>
                {PROJECTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Acceptance criteria (one per line, optional now)</span>
            <textarea value={acceptanceCriteria} onChange={(e) => setAcceptanceCriteria(e.target.value)} className={inputClass} rows={3} />
          </label>

          {showAcceptanceHint && (
            <div className="rounded-chip border border-status-stale/40 bg-status-stale/10 px-3 py-2 text-sm text-status-stale">
              No acceptance criteria yet — the card will save, but Work Item Guard will show <strong>missing</strong> and block it from
              entering Specification until criteria are added.
            </div>
          )}
          {error && (
            <div className="rounded-chip border border-status-blocked/40 bg-status-blocked/10 px-3 py-2 text-sm text-status-blocked">{error}</div>
          )}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-chip border border-hairline px-3 py-1.5 text-sm text-ink-secondary hover:border-hairline-strong">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-chip bg-beacon px-3 py-1.5 text-sm font-medium text-white hover:bg-beacon-dim disabled:opacity-50"
          >
            {submitting ? 'Dispatching…' : 'Create card'}
          </button>
        </div>
      </div>
    </div>
  )
}

const inputClass =
  'w-full rounded-chip border border-hairline bg-void px-2.5 py-1.5 text-sm text-ink-primary outline-none focus:border-beacon'
