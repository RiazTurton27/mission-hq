import { useState } from 'react'
import type { ReactNode } from 'react'
import { ARTIFACT_BY_ID, BACKLOG_ITEM_BY_ID, MEMORY_NODE_BY_ID, PROJECT_BY_ID } from '../../fixtures'
import { useAppStore } from '../../store/useAppStore'
import type { ModelProvider } from '../../types'

const AGENT_TYPES = ['implementation-agent', 'qa-agent', 'debug-agent', 'architecture-agent', 'requirements-agent']

const MODELS_BY_PROVIDER: Record<ModelProvider, string[]> = {
  anthropic: ['claude-sonnet-5', 'claude-opus-4-8', 'claude-haiku-4-5'],
  openai: ['gpt-5.2-codex', 'gpt-5.2'],
  google: ['gemini-3-pro', 'gemini-3-flash'],
  local: ['llama-3.3-70b-local'],
  custom: ['custom-endpoint'],
}

export function AllocationModal({ workItemIds, onClose }: { workItemIds: string[]; onClose: () => void }) {
  const cards = useAppStore((s) => s.cards)
  const allocateAgent = useAppStore((s) => s.allocateAgent)

  const items = workItemIds.map((id) => BACKLOG_ITEM_BY_ID[id]).filter(Boolean)
  const projectId = items[0]?.projectId
  const project = projectId ? PROJECT_BY_ID[projectId] : undefined

  const [agentType, setAgentType] = useState(AGENT_TYPES[0])
  const [provider, setProvider] = useState<ModelProvider>('anthropic')
  const [model, setModel] = useState(MODELS_BY_PROVIDER.anthropic[0])
  const [runMode, setRunMode] = useState<'draft' | 'review-only' | 'execute'>('execute')
  const [openTerminal, setOpenTerminal] = useState(true)
  const [result, setResult] = useState<{ status: 'allowed'; runId: string } | { status: 'blocked'; reason: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const blockedItems = workItemIds
    .map((id) => cards.find((c) => c.backlogItemId === id))
    .filter((c) => c && (c.guardStatus === 'blocking' || c.guardStatus === 'escalated'))

  const missingArtifacts = items.flatMap((item) =>
    item.linkedArtifactIds.filter((id) => {
      const a = ARTIFACT_BY_ID[id]
      return !a || a.freshness !== 'fresh'
    }),
  )

  const memoryPreview = items.flatMap((item) => item.memoryNodeIds.map((id) => MEMORY_NODE_BY_ID[id]).filter(Boolean))
  const estTokens = 20_000 + items.length * 35_000
  const estCost = (estTokens / 1000) * 0.012

  async function handleApprove() {
    setSubmitting(true)
    const r = await allocateAgent({ workItemIds, projectId: projectId ?? '', agentType, provider, model, runMode })
    setSubmitting(false)
    setResult(r)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/70" />
      <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-panel border border-hairline bg-elevated shadow-drawer">
        <div className="border-b border-hairline px-5 py-3.5">
          <h2 className="font-display text-base font-semibold text-ink-primary">Allocate agent</h2>
          <p className="font-mono text-micro text-ink-tertiary">
            {items.length} work item{items.length !== 1 ? 's' : ''} · {project?.name}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!result ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                {items.map((item) => (
                  <div key={item.id} className="truncate rounded-chip border border-hairline bg-void px-2.5 py-1.5 text-sm text-ink-secondary">
                    {item.title}
                  </div>
                ))}
              </div>

              {blockedItems.length > 0 && (
                <Notice tone="blocked">
                  {blockedItems.length} item(s) are currently blocked by Work Item Guard. Allocation will be rejected until resolved or
                  overridden.
                </Notice>
              )}
              {missingArtifacts.length > 0 && (
                <Notice tone="stale">{missingArtifacts.length} linked artifact(s) are stale or missing — the agent may work from outdated context.</Notice>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Agent type</span>
                  <select value={agentType} onChange={(e) => setAgentType(e.target.value)} className={selectClass}>
                    {AGENT_TYPES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Run mode</span>
                  <select value={runMode} onChange={(e) => setRunMode(e.target.value as typeof runMode)} className={selectClass}>
                    <option value="draft">draft</option>
                    <option value="review-only">review-only</option>
                    <option value="execute">execute</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Provider</span>
                  <select
                    value={provider}
                    onChange={(e) => {
                      const p = e.target.value as ModelProvider
                      setProvider(p)
                      setModel(MODELS_BY_PROVIDER[p][0])
                    }}
                    className={selectClass}
                  >
                    {(Object.keys(MODELS_BY_PROVIDER) as ModelProvider[]).map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Model</span>
                  <select value={model} onChange={(e) => setModel(e.target.value)} className={selectClass}>
                    {MODELS_BY_PROVIDER[provider].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="rounded-chip border border-hairline bg-void px-3 py-2 font-mono text-micro text-ink-tertiary">
                est. {estTokens.toLocaleString()} tokens · ${estCost.toFixed(2)}
              </div>

              <label className="flex items-center gap-2 text-sm text-ink-secondary">
                <input type="checkbox" checked={openTerminal} onChange={(e) => setOpenTerminal(e.target.checked)} className="accent-beacon" />
                Open terminal session after allocation
              </label>

              <div>
                <div className="mb-1 font-mono text-micro uppercase tracking-wide text-ink-tertiary">Memory context preview</div>
                {memoryPreview.length === 0 ? (
                  <p className="text-sm text-ink-tertiary">No memory nodes linked to this work item.</p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {memoryPreview.map((m) => (
                      <div key={m.id} className="truncate rounded-chip border border-dashed border-hairline px-2 py-1 text-sm text-ink-secondary">
                        {m.title}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : result.status === 'allowed' ? (
            <Notice tone="allowed">
              Agent run <span className="font-mono">{result.runId}</span> created ({runMode} mode).{' '}
              {openTerminal ? 'Find it under the Agents or Terminal tab once you close this.' : ''}
            </Notice>
          ) : (
            <Notice tone="blocked">{result.reason}</Notice>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-hairline px-5 py-3.5">
          <button onClick={onClose} className="rounded-chip border border-hairline px-3 py-1.5 text-sm text-ink-secondary hover:border-hairline-strong">
            {result?.status === 'allowed' ? 'Close' : 'Cancel'}
          </button>
          {!result && (
            <button
              onClick={handleApprove}
              disabled={submitting}
              className="rounded-chip bg-beacon px-3 py-1.5 text-sm font-medium text-white hover:bg-beacon-dim disabled:opacity-50"
            >
              {submitting ? 'Dispatching…' : 'Approve'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const selectClass = 'w-full rounded-chip border border-hairline bg-void px-2.5 py-1.5 text-sm text-ink-primary outline-none focus:border-beacon'

function Notice({ tone, children }: { tone: 'blocked' | 'stale' | 'allowed'; children: ReactNode }) {
  const cls =
    tone === 'blocked'
      ? 'border-status-blocked/40 bg-status-blocked/10 text-status-blocked'
      : tone === 'stale'
        ? 'border-status-stale/40 bg-status-stale/10 text-status-stale'
        : 'border-status-passed/40 bg-status-passed/10 text-status-passed'
  return <div className={`rounded-chip border px-3 py-2 text-sm ${cls}`}>{children}</div>
}
