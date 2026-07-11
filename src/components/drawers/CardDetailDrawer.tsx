import { useState } from 'react'
import type { ReactNode } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { Drawer } from '../layout/Drawer'
import { GateBadge } from '../status/GateBadge'
import { GuardBadge } from '../status/GuardBadge'
import { WorkItemGuardPanel } from './WorkItemGuardPanel'
import { ARTIFACT_BY_ID, BACKLOG_ITEM_BY_ID, PROJECT_BY_ID } from '../../fixtures'
import { evaluateMoveCard } from '../../lib/moveCardPolicy'
import { canPerform } from '../../lib/permissions'
import { KANBAN_COLUMNS } from '../../types'
import { AllocationModal } from '../agents/AllocationModal'

export function CardDetailDrawer() {
  const openCardId = useAppStore((s) => s.openCardId)
  const openCard = useAppStore((s) => s.openCard)
  const cards = useAppStore((s) => s.cards)
  const role = useAppStore((s) => s.role)
  const moveCard = useAppStore((s) => s.moveCard)
  const requestHdr = useAppStore((s) => s.requestHdr)
  const deleteCard = useAppStore((s) => s.deleteCard)
  const guardAssessments = useAppStore((s) => s.guardAssessments)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [allocateOpen, setAllocateOpen] = useState(false)

  const card = cards.find((c) => c.id === openCardId)
  const item = card ? BACKLOG_ITEM_BY_ID[card.backlogItemId] : undefined
  const project = card ? PROJECT_BY_ID[card.projectId] : undefined

  function close() {
    openCard(null)
    setConfirmDelete(false)
  }

  if (!card || !item) {
    return <Drawer open={Boolean(openCardId)} onClose={close} title="Card"><p className="text-ink-tertiary">Loading…</p></Drawer>
  }

  const parentArtifact = item.linkedArtifactIds.map((id) => ARTIFACT_BY_ID[id]).find(Boolean)

  return (
    <Drawer open onClose={close} eyebrow={`${card.projectCode} · ${item.itemType.replace('_', ' ')}`} title={card.title} width={520}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-chip border border-hairline px-1.5 py-0.5 font-mono text-micro text-ink-secondary">{card.priority}</span>
          {typeof card.points === 'number' && (
            <span className="rounded-chip border border-hairline px-1.5 py-0.5 font-mono text-micro text-ink-secondary">{card.points} pt</span>
          )}
          <span className="rounded-chip border border-hairline px-1.5 py-0.5 font-mono text-micro text-ink-secondary">{project?.name}</span>
          {card.tags.map((t) => (
            <span key={t} className="rounded-chip bg-void px-1.5 py-0.5 font-mono text-micro text-ink-tertiary">
              {t}
            </span>
          ))}
        </div>

        {item.description && <p className="text-sm text-ink-secondary">{item.description}</p>}

        <Section title="Move to column">
          <div className="flex flex-wrap gap-1.5">
            {KANBAN_COLUMNS.map((col) => {
              const isCurrent = col.id === card.column
              const evalResult = evaluateMoveCard(card, item, col.id)
              const disabled = isCurrent || evalResult.status === 'blocked' || !canPerform(role, 'move_card')
              return (
                <button
                  key={col.id}
                  disabled={disabled}
                  title={
                    isCurrent
                      ? 'Current column'
                      : evalResult.status === 'blocked'
                        ? evalResult.reason
                        : !canPerform(role, 'move_card')
                          ? 'Your role cannot move cards'
                          : `Move to ${col.label}`
                  }
                  onClick={async () => {
                    const result = await moveCard(card.id, col.id)
                    if (result.status === 'blocked' && result.route === 'guard') {
                      requestHdr({ kind: 'move_card', cardId: card.id, toColumn: col.id })
                    }
                  }}
                  className={`rounded-chip border px-2 py-1 text-micro font-mono ${
                    isCurrent
                      ? 'border-beacon/40 bg-beacon/15 text-beacon'
                      : disabled
                        ? 'border-hairline text-ink-tertiary/50'
                        : 'border-hairline text-ink-secondary hover:border-hairline-strong hover:text-ink-primary'
                  }`}
                >
                  {col.label}
                </button>
              )
            })}
          </div>
        </Section>

        {item.acceptanceCriteria && item.acceptanceCriteria.length > 0 ? (
          <Section title="Acceptance criteria">
            <ul className="list-inside list-disc text-sm text-ink-secondary">
              {item.acceptanceCriteria.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Section>
        ) : (
          <Section title="Acceptance criteria">
            <p className="text-sm text-status-stale">None recorded yet — required before this story can enter Specification.</p>
          </Section>
        )}

        {card.gate && (
          <Section title="Gate">
            <div className="flex items-center justify-between rounded-chip border border-hairline bg-elevated px-2.5 py-2">
              <GateBadge status={card.gate.status} />
              <span className="font-mono text-micro text-ink-tertiary">{card.gate.gateName}</span>
            </div>
            {card.gate.summary && <p className="mt-1.5 text-sm text-ink-secondary">{card.gate.summary}</p>}
            <div className="mt-1 font-mono text-micro text-ink-tertiary">
              {card.gate.lastRunAt ? `Last run ${new Date(card.gate.lastRunAt).toLocaleString()}` : 'Never run'}
              {card.gate.evidenceRef && ` · evidence: ${card.gate.evidenceRef}`}
            </div>
          </Section>
        )}

        <Section title="Guard status">
          <GuardBadge status={card.guardStatus} />
        </Section>

        <Section title="Linked artifacts & evidence">
          <div className="flex flex-col gap-1 text-sm">
            {item.linkedArtifactIds.length === 0 && item.evidenceRefs.length === 0 && (
              <span className="text-ink-tertiary">None linked.</span>
            )}
            {item.linkedArtifactIds.map((id) => {
              const a = ARTIFACT_BY_ID[id]
              return (
                <div key={id} className="flex items-center justify-between rounded-chip border border-hairline px-2 py-1">
                  <span className="truncate text-ink-secondary">{a?.title ?? id}</span>
                  <span className="font-mono text-micro text-ink-tertiary">{a?.status ?? '—'}</span>
                </div>
              )
            })}
            {item.evidenceRefs.map((ref) => (
              <div key={ref} className="rounded-chip border border-dashed border-hairline px-2 py-1 font-mono text-micro text-ink-tertiary">
                {ref}
              </div>
            ))}
          </div>
        </Section>

        {card.owner && (
          <Section title="Owner">
            <span className="font-mono text-sm text-ink-secondary">{card.owner}</span>
          </Section>
        )}

        {canPerform(role, 'allocate_agent') && (
          <button
            onClick={() => setAllocateOpen(true)}
            className="self-start rounded-chip border border-hairline px-2.5 py-1.5 text-sm text-ink-secondary hover:border-beacon/40 hover:text-beacon"
          >
            Allocate agent →
          </button>
        )}

        <div className="border-t border-hairline pt-4">
          <WorkItemGuardPanel workItemId={item.id} parentFreshness={parentArtifact?.freshness ?? 'missing'} existing={guardAssessments[item.id]} />
        </div>

        {canPerform(role, 'delete_card') && (
          <div className="border-t border-hairline pt-4">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-ink-secondary">Delete this card permanently?</span>
                <button
                  onClick={() => deleteCard(card.id)}
                  className="rounded-chip bg-status-failed px-2.5 py-1 text-micro font-mono text-white hover:opacity-90"
                >
                  Confirm delete
                </button>
                <button onClick={() => setConfirmDelete(false)} className="text-micro font-mono text-ink-tertiary">
                  Cancel
                </button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="font-mono text-micro text-status-failed hover:underline">
                Delete card
              </button>
            )}
          </div>
        )}
      </div>
      {allocateOpen && <AllocationModal workItemIds={[item.id]} onClose={() => setAllocateOpen(false)} />}
    </Drawer>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 font-mono text-micro uppercase tracking-wide text-ink-tertiary">{title}</div>
      {children}
    </div>
  )
}
