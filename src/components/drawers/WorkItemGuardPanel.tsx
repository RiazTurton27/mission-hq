import { useEffect, useState } from 'react'
import { IMPACT_LENSES } from '../../types'
import type { ArtifactFreshness, ImpactFlags, WorkItemImpactAssessment } from '../../types'
import { emptyImpactFlags } from '../../lib/guard'
import { suggestGuardFlags } from '../../lib/aiGuardSuggestions'
import { useAppStore } from '../../store/useAppStore'
import { canPerform } from '../../lib/permissions'

const DECISION_LABEL: Record<string, string> = {
  inherit_parent_governance: 'Inherit parent governance',
  inherit_with_conditions: 'Inherit with conditions',
  requires_feature_review: 'Requires feature review',
  requires_prd_refinement: 'Requires PRD refinement',
  requires_validation_recheck: 'Requires validation recheck',
  requires_architecture_review: 'Requires architecture review',
  requires_security_review: 'Requires security review',
  requires_platform_review: 'Requires platform review',
  requires_release_review: 'Requires release review',
  requires_full_revalidation: 'Requires full revalidation',
  escalate_to_human: 'Escalated to human',
  reject_progression: 'Progression rejected',
}

export function WorkItemGuardPanel({
  workItemId,
  parentFreshness,
  existing,
}: {
  workItemId: string
  parentFreshness: ArtifactFreshness
  existing?: WorkItemImpactAssessment
}) {
  const role = useAppStore((s) => s.role)
  const runGuard = useAppStore((s) => s.runGuard)
  const guardPending = useAppStore((s) => s.guardPending)
  const requestHdr = useAppStore((s) => s.requestHdr)

  const [mode, setMode] = useState<'manual' | 'ai_assisted'>('manual')
  const [flags, setFlags] = useState<ImpactFlags>(existing?.impactFlags ?? emptyImpactFlags())
  const [result, setResult] = useState<WorkItemImpactAssessment | undefined>(existing)

  useEffect(() => {
    setFlags(existing?.impactFlags ?? emptyImpactFlags())
    setResult(existing)
    setMode('manual')
  }, [workItemId, existing])

  const suggestion = suggestGuardFlags(workItemId)
  const canEdit = canPerform(role, 'edit_guard_flags')
  const canOverride = canPerform(role, 'override_guard')

  function applySuggestion(lens: keyof ImpactFlags) {
    setFlags((f) => ({ ...f, [lens]: suggestion.flags[lens] ?? false }))
  }

  function applyAllSuggestions() {
    setFlags((f) => {
      const next = { ...f }
      for (const lens of IMPACT_LENSES) {
        if (lens.id in suggestion.flags) next[lens.id] = suggestion.flags[lens.id] ?? false
      }
      return next
    })
  }

  async function handleSubmit() {
    const assessment = await runGuard({ workItemId, classificationMode: mode, flags })
    setResult(assessment)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink-primary">Work Item Scope &amp; Impact Guard</h3>
        <div className="flex rounded-chip border border-hairline p-0.5">
          <button
            onClick={() => setMode('manual')}
            className={`rounded-chip px-2 py-0.5 text-micro font-mono ${mode === 'manual' ? 'bg-beacon/20 text-beacon' : 'text-ink-tertiary'}`}
          >
            Manual
          </button>
          <button
            onClick={() => setMode('ai_assisted')}
            className={`rounded-chip px-2 py-0.5 text-micro font-mono ${mode === 'ai_assisted' ? 'bg-beacon/20 text-beacon' : 'text-ink-tertiary'}`}
          >
            AI-assisted
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-chip border border-hairline bg-void px-2.5 py-1.5 text-sm">
        <span className="text-ink-tertiary">Parent artifact freshness:</span>
        <FreshnessBadge freshness={parentFreshness} />
      </div>

      {mode === 'ai_assisted' && (
        <div className="rounded-panel border border-dashed border-beacon/40 bg-beacon/[0.05] p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-micro uppercase tracking-wide text-beacon">AI suggestion — advisory, not final</span>
            <button onClick={applyAllSuggestions} className="font-mono text-micro text-beacon underline underline-offset-2">
              Accept all
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {IMPACT_LENSES.filter((l) => suggestion.why[l.id]).map((l) => (
              <div key={l.id} className="text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-ink-primary">{l.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-micro text-ink-tertiary">{Math.round((suggestion.confidence[l.id] ?? 0) * 100)}% conf.</span>
                    <button onClick={() => applySuggestion(l.id)} className="font-mono text-micro text-beacon underline underline-offset-2">
                      apply
                    </button>
                  </div>
                </div>
                <p className="text-ink-secondary">{suggestion.why[l.id]}</p>
              </div>
            ))}
          </div>
          {suggestion.clarifyingQuestions.length > 0 && (
            <div className="mt-3 border-t border-beacon/20 pt-2">
              <div className="mb-1 font-mono text-micro uppercase tracking-wide text-ink-tertiary">Clarifying questions</div>
              <ul className="list-inside list-disc text-sm text-ink-secondary">
                {suggestion.clarifyingQuestions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {IMPACT_LENSES.map((lens) => (
          <label key={lens.id} className="flex items-start gap-2 rounded-chip border border-hairline bg-elevated px-2.5 py-2">
            <input
              type="checkbox"
              checked={flags[lens.id]}
              disabled={!canEdit}
              onChange={(e) => setFlags((f) => ({ ...f, [lens.id]: e.target.checked }))}
              className="mt-0.5 accent-beacon"
            />
            <span>
              <span className="block text-sm font-medium text-ink-primary">{lens.label}</span>
              <span className="block text-micro text-ink-tertiary">{lens.trigger}</span>
            </span>
          </label>
        ))}
      </div>

      {canEdit ? (
        <button
          onClick={handleSubmit}
          disabled={guardPending === workItemId}
          className="self-start rounded-chip bg-beacon px-3 py-1.5 text-sm font-medium text-white hover:bg-beacon-dim disabled:opacity-50"
        >
          {guardPending === workItemId ? 'Assessing…' : 'Run guard assessment'}
        </button>
      ) : (
        <p className="font-mono text-micro text-ink-tertiary">Your role can view this assessment but cannot edit flags or re-run it.</p>
      )}

      {result && (
        <div className="rounded-panel border border-ink-primary/20 bg-elevated p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">Guard decision — authoritative</span>
            <span className={`rounded-chip px-1.5 py-0.5 font-mono text-micro ${result.decision.canProceed ? 'bg-status-passed/15 text-status-passed' : 'bg-status-blocked/15 text-status-blocked'}`}>
              {result.decision.canProceed ? 'can proceed' : 'cannot proceed'}
            </span>
          </div>
          <div className="mb-1 font-display text-sm font-semibold text-ink-primary">{DECISION_LABEL[result.decision.value]}</div>
          <div className="mb-2 font-mono text-micro text-ink-tertiary">
            workflowAction: {result.decision.workflowAction}
            {result.decision.nextAgent ? ` · nextAgent: ${result.decision.nextAgent}` : ''}
          </div>

          {result.findings.blocking.length > 0 && (
            <FindingList label="Blocking" tone="text-status-blocked" items={result.findings.blocking} />
          )}
          {result.findings.conditional.length > 0 && (
            <FindingList label="Conditional" tone="text-status-stale" items={result.findings.conditional} />
          )}
          {result.findings.advisory.length > 0 && (
            <FindingList label="Advisory" tone="text-ink-secondary" items={result.findings.advisory} />
          )}
          {result.tasksToCreate.length > 0 && (
            <FindingList label="Tasks to create" tone="text-beacon" items={result.tasksToCreate} />
          )}

          {!result.decision.canProceed && (
            <div className="mt-3 border-t border-hairline pt-2">
              {canOverride ? (
                <button
                  onClick={() => requestHdr({ kind: 'guard_override', workItemId })}
                  className="rounded-chip border border-beacon/40 px-2.5 py-1 text-micro font-mono text-beacon hover:bg-beacon/10"
                >
                  Override with Human Decision Record
                </button>
              ) : (
                <span className="font-mono text-micro text-ink-tertiary">Your role cannot file an override for this block.</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function FindingList({ label, tone, items }: { label: string; tone: string; items: string[] }) {
  return (
    <div className="mt-1.5">
      <div className={`font-mono text-micro uppercase tracking-wide ${tone}`}>{label}</div>
      <ul className="list-inside list-disc text-sm text-ink-secondary">
        {items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </div>
  )
}

function FreshnessBadge({ freshness }: { freshness: ArtifactFreshness }) {
  const cls =
    freshness === 'fresh'
      ? 'text-status-passed bg-status-passed/10 border-status-passed/40'
      : freshness === 'stale'
        ? 'text-status-stale bg-status-stale/10 border-status-stale/40'
        : 'text-status-failed bg-status-failed/10 border-status-failed/40'
  return <span className={`rounded-chip border px-1.5 py-0.5 font-mono text-micro ${cls}`}>{freshness}</span>
}
