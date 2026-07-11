import { useState } from 'react'
import type { ReactNode } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { validateHumanDecisionRecord } from '../../lib/guard'
import type { HumanDecisionRecord } from '../../types'

// One override component, reused everywhere Mission HQ lets a human override
// a guard or gate: owner, rationale, accepted risk, expiry, timestamp.
export function HumanDecisionRecordModal() {
  const ctx = useAppStore((s) => s.hdrContext)
  const cancel = useAppStore((s) => s.cancelHdr)
  const submit = useAppStore((s) => s.submitHdr)

  const [owner, setOwner] = useState('')
  const [rationale, setRationale] = useState('')
  const [acceptedRisk, setAcceptedRisk] = useState('')
  const [expiry, setExpiry] = useState('')
  const [errors, setErrors] = useState<string[]>([])

  if (!ctx) return null

  const targetLabel =
    ctx.kind === 'move_card' ? 'this card move' : ctx.kind === 'guard_override' ? 'this Work Item Guard decision' : 'this gate result'

  const targetId = ctx.kind === 'guard_override' ? ctx.workItemId : ctx.cardId

  const handleSubmit = () => {
    const hdr: Partial<HumanDecisionRecord> = { owner, rationale, acceptedRisk, expiry }
    const missing = validateHumanDecisionRecord(hdr)
    if (missing.length) {
      setErrors(missing)
      return
    }
    submit({
      owner,
      rationale,
      acceptedRisk,
      expiry,
      overriddenAction: ctx.kind,
      targetId,
      timestamp: new Date().toISOString(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button aria-label="Close" onClick={cancel} className="absolute inset-0 bg-black/70" />
      <div className="relative w-full max-w-md rounded-panel border border-beacon/40 bg-elevated p-5 shadow-drawer">
        <div className="mb-1 font-mono text-micro uppercase tracking-wide text-beacon">Human Decision Record</div>
        <h2 className="mb-3 font-display text-base font-semibold text-ink-primary">Override {targetLabel}</h2>
        <p className="mb-4 text-sm text-ink-secondary">
          Overrides are logged to the audit trail permanently. This does not delete the block — it records who accepted the risk of
          proceeding anyway.
        </p>

        <div className="flex flex-col gap-3">
          <Field label="Owner">
            <input value={owner} onChange={(e) => setOwner(e.target.value)} className={inputClass} placeholder="Name or role" />
          </Field>
          <Field label="Rationale">
            <textarea value={rationale} onChange={(e) => setRationale(e.target.value)} className={inputClass} rows={2} placeholder="Why proceed despite the block?" />
          </Field>
          <Field label="Accepted risk">
            <textarea value={acceptedRisk} onChange={(e) => setAcceptedRisk(e.target.value)} className={inputClass} rows={2} placeholder="What could go wrong, specifically?" />
          </Field>
          <Field label="Expiry">
            <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className={inputClass} />
          </Field>
        </div>

        {errors.length > 0 && (
          <div className="mt-3 rounded-chip border border-status-blocked/40 bg-status-blocked/10 px-3 py-2 text-sm text-status-blocked">
            {errors.join(' · ')}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={cancel} className="rounded-chip border border-hairline px-3 py-1.5 text-sm text-ink-secondary hover:border-hairline-strong">
            Cancel
          </button>
          <button onClick={handleSubmit} className="rounded-chip bg-beacon px-3 py-1.5 text-sm font-medium text-white hover:bg-beacon-dim">
            File override
          </button>
        </div>
      </div>
    </div>
  )
}

const inputClass =
  'w-full rounded-chip border border-hairline bg-void px-2.5 py-1.5 text-sm text-ink-primary outline-none focus:border-beacon'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">{label}</span>
      {children}
    </label>
  )
}
