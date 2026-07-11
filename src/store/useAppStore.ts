import { create } from 'zustand'
import { dispatchCommand } from '../lib/commandBus'
import { computeGuardDecision, emptyImpactFlags, validateHumanDecisionRecord } from '../lib/guard'
import { columnIndex, evaluateMoveCard } from '../lib/moveCardPolicy'
import { deriveBacklogOnlyCards } from '../lib/backlogToCards'
import {
  AGENT_RUNS,
  ARTIFACT_BY_ID,
  AUDIT_EVENTS_DESC,
  BACKLOG_ITEM_BY_ID,
  BOARD_CARDS,
  GUARD_ASSESSMENTS,
  MEMORY_NODES,
  PROJECTS,
} from '../fixtures'
import { KANBAN_COLUMNS } from '../types'
import type {
  AgentRun,
  AgentRunStatus,
  AuditEvent,
  BoardCardView,
  CommandResult,
  GuardStatus,
  HumanDecisionRecord,
  ImpactFlags,
  KanbanColumnId,
  MemoryNode,
  MemoryReviewStatus,
  ModelProvider,
  Role,
  WorkItemImpactAssessment,
} from '../types'

export type AllocateResult = { status: 'allowed'; runId: string } | { status: 'blocked'; reason: string }

export type Toast = {
  id: string
  tone: 'blocked' | 'allowed' | 'info'
  message: string
  reason?: string
}

let toastSeq = 0
let auditSeq = 1000

function nowIso() {
  return new Date().toISOString()
}

type HdrContext =
  | { kind: 'move_card'; cardId: string; toColumn: KanbanColumnId }
  | { kind: 'guard_override'; workItemId: string }
  | { kind: 'gate_override'; cardId: string }

type State = {
  role: Role
  activeProjectId: string | null

  cards: BoardCardView[]
  pendingCardId: string | null

  guardAssessments: Record<string, WorkItemImpactAssessment>
  guardPending: string | null

  agentRuns: AgentRun[]
  memoryNodes: MemoryNode[]
  auditLog: AuditEvent[]
  toasts: Toast[]

  openCardId: string | null
  hdrContext: HdrContext | null

  setRole: (role: Role) => void
  setActiveProjectId: (id: string | null) => void
  openCard: (id: string | null) => void

  moveCard: (cardId: string, toColumn: KanbanColumnId, hdr?: HumanDecisionRecord) => Promise<CommandResult>
  requestHdr: (ctx: HdrContext) => void
  cancelHdr: () => void
  submitHdr: (hdr: HumanDecisionRecord) => Promise<void>

  addCard: (input: {
    title: string
    projectId: string
    itemType: 'user_story' | 'task' | 'bug'
    acceptanceCriteria?: string[]
  }) => Promise<CommandResult>
  deleteCard: (cardId: string) => Promise<CommandResult>

  runGuard: (input: {
    workItemId: string
    classificationMode: 'manual' | 'ai_assisted'
    flags: ImpactFlags
  }) => Promise<WorkItemImpactAssessment>

  allocateAgent: (input: {
    workItemIds: string[]
    projectId: string
    agentType: string
    provider: ModelProvider
    model: string
    runMode: 'draft' | 'review-only' | 'execute'
  }) => Promise<AllocateResult>

  promoteMemoryNode: (id: string) => void
  dismissToast: (id: string) => void
  pushToast: (t: Omit<Toast, 'id'>) => void
  logAudit: (e: Omit<AuditEvent, 'id' | 'timestamp'>) => void
}

export const useAppStore = create<State>((set, get) => ({
  role: 'engineering_lead',
  activeProjectId: null,

  cards: [...BOARD_CARDS.map((c) => ({ ...c })), ...deriveBacklogOnlyCards(BOARD_CARDS)],
  pendingCardId: null,

  guardAssessments: { ...GUARD_ASSESSMENTS },
  guardPending: null,

  agentRuns: AGENT_RUNS.map((r) => ({ ...r })),
  memoryNodes: MEMORY_NODES.map((m) => ({ ...m })),
  auditLog: AUDIT_EVENTS_DESC.map((e) => ({ ...e })),
  toasts: [],

  openCardId: null,
  hdrContext: null,

  setRole: (role) => set({ role }),
  setActiveProjectId: (id) => set({ activeProjectId: id }),
  openCard: (id) => set({ openCardId: id }),

  pushToast: (t) => {
    const id = `toast-${++toastSeq}`
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }))
    setTimeout(() => get().dismissToast(id), 6000)
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  logAudit: (e) => {
    const event: AuditEvent = { ...e, id: `audit-${++auditSeq}`, timestamp: nowIso() }
    set((s) => ({ auditLog: [event, ...s.auditLog] }))
  },

  moveCard: async (cardId, toColumn, hdr) => {
    const card = get().cards.find((c) => c.id === cardId)
    if (!card) return { status: 'blocked', reason: 'Card not found.' }

    set({ pendingCardId: cardId })

    const result = await dispatchCommand((): CommandResult => {
      if (hdr) return { status: 'allowed' }
      return evaluateMoveCard(card, BACKLOG_ITEM_BY_ID[card.backlogItemId], toColumn)
    })

    if (result.status === 'allowed') {
      set((s) => ({
        cards: s.cards.map((c) => {
          if (c.id !== cardId) return c
          const toIdx = columnIndex(toColumn)
          const colDef = KANBAN_COLUMNS[toIdx]
          return {
            ...c,
            column: toColumn,
            gate: colDef.gateScript
              ? { gateName: colDef.gateScript, status: 'running', lastRunAt: nowIso(), summary: 'Gate check queued on entry to this column.' }
              : undefined,
          }
        }),
        pendingCardId: null,
      }))
      get().logAudit({
        kind: 'command',
        actor: `${get().role}:you`,
        summary: `${hdr ? 'Override: moved' : 'Moved'} ${card.projectCode}-card → ${toColumn}`,
        detail: hdr ? `HDR override by ${hdr.owner}: ${hdr.rationale}` : undefined,
        outcome: 'allowed',
        projectId: card.projectId,
      })
    } else {
      set({ pendingCardId: null })
      get().pushToast({ tone: 'blocked', message: `Move blocked: ${card.title}`, reason: result.reason })
      get().logAudit({
        kind: 'command',
        actor: `${get().role}:you`,
        summary: `Requested move ${card.projectCode}-card → ${toColumn}`,
        detail: result.reason,
        outcome: 'blocked',
        projectId: card.projectId,
      })
    }

    return result
  },

  requestHdr: (ctx) => set({ hdrContext: ctx }),
  cancelHdr: () => set({ hdrContext: null }),

  submitHdr: async (hdr) => {
    const ctx = get().hdrContext
    if (!ctx) return
    const missing = validateHumanDecisionRecord(hdr)
    if (missing.length) {
      get().pushToast({ tone: 'blocked', message: 'Human Decision Record incomplete', reason: missing.join('; ') })
      return
    }
    set({ hdrContext: null })

    if (ctx.kind === 'move_card') {
      await get().moveCard(ctx.cardId, ctx.toColumn, hdr)
    } else if (ctx.kind === 'guard_override') {
      const prev = get().guardAssessments[ctx.workItemId]
      if (prev) {
        set((s) => ({
          guardAssessments: {
            ...s.guardAssessments,
            [ctx.workItemId]: { ...prev, decision: { ...prev.decision, canProceed: true, workflowAction: 'proceed_with_override' } },
          },
          cards: s.cards.map((c) => (c.backlogItemId === ctx.workItemId ? { ...c, guardStatus: 'valid' as GuardStatus } : c)),
        }))
      }
      get().logAudit({
        kind: 'decision',
        actor: `${get().role}:you`,
        summary: `Guard override recorded for ${ctx.workItemId}`,
        detail: `Owner ${hdr.owner}. Accepted risk: ${hdr.acceptedRisk}. Expires ${hdr.expiry}.`,
        outcome: 'allowed',
      })
      get().pushToast({ tone: 'info', message: 'Human Decision Record filed — guard override applied.' })
    } else if (ctx.kind === 'gate_override') {
      set((s) => ({
        cards: s.cards.map((c) =>
          c.id === ctx.cardId && c.gate ? { ...c, gate: { ...c.gate, status: 'passed', summary: `Overridden by ${hdr.owner}.` } } : c,
        ),
      }))
      get().logAudit({
        kind: 'decision',
        actor: `${get().role}:you`,
        summary: `Gate override recorded for ${ctx.cardId}`,
        detail: `Owner ${hdr.owner}. Accepted risk: ${hdr.acceptedRisk}. Expires ${hdr.expiry}.`,
        outcome: 'allowed',
      })
      get().pushToast({ tone: 'info', message: 'Human Decision Record filed — gate override applied.' })
    }
  },

  addCard: async (input) => {
    const result = await dispatchCommand((): CommandResult => {
      if (!input.title.trim()) return { status: 'blocked', reason: 'Title is required.' }
      return { status: 'allowed' }
    }, { minMs: 200, maxMs: 400 })

    if (result.status === 'allowed') {
      const project = PROJECTS.find((p) => p.id === input.projectId)
      const id = `bc-new-${Date.now()}`
      const needsAcceptance = input.itemType === 'user_story' && !input.acceptanceCriteria?.length
      const card: BoardCardView = {
        id,
        backlogItemId: id,
        projectId: input.projectId,
        projectCode: project?.code ?? '—',
        title: input.title,
        priority: 'medium',
        tags: [],
        column: 'stories',
        guardStatus: needsAcceptance ? 'missing' : 'valid',
      }
      BACKLOG_ITEM_BY_ID[id] = {
        id,
        projectId: input.projectId,
        itemType: input.itemType,
        title: input.title,
        workflowState: 'ready_for_build',
        priority: 'medium',
        linkedArtifactIds: [],
        evidenceRefs: [],
        memoryNodeIds: [],
        tags: [],
        acceptanceCriteria: input.acceptanceCriteria,
        guardStatus: needsAcceptance ? 'missing' : 'valid',
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }
      set((s) => ({ cards: [...s.cards, card] }))
      get().logAudit({ kind: 'command', actor: `${get().role}:you`, summary: `Added card "${input.title}"`, outcome: 'allowed', projectId: input.projectId })
    }
    return result
  },

  deleteCard: async (cardId) => {
    const card = get().cards.find((c) => c.id === cardId)
    const result = await dispatchCommand(() => ({ status: 'allowed' }) as CommandResult, { minMs: 200, maxMs: 400 })
    if (result.status === 'allowed') {
      set((s) => ({ cards: s.cards.filter((c) => c.id !== cardId), openCardId: null }))
      if (card) get().logAudit({ kind: 'command', actor: `${get().role}:you`, summary: `Deleted card "${card.title}"`, outcome: 'allowed', projectId: card.projectId })
    }
    return result
  },

  runGuard: async ({ workItemId, classificationMode, flags }) => {
    set({ guardPending: workItemId })
    const item = BACKLOG_ITEM_BY_ID[workItemId]
    const parentArtifact = item?.linkedArtifactIds.map((id) => ARTIFACT_BY_ID[id]).find(Boolean)
    await new Promise((r) => setTimeout(r, 500 + Math.random() * 500))

    const assessment = computeGuardDecision({
      workItemId,
      classificationMode,
      flags,
      parentFreshness: parentArtifact?.freshness ?? 'missing',
      inheritedArtifacts: item?.linkedArtifactIds ?? [],
      hasNonBlockingObligations: false,
      assessedBy: `${get().role}:you`,
      now: nowIso(),
    })

    const guardStatus: GuardStatus = !assessment.decision.canProceed
      ? assessment.decision.value === 'escalate_to_human'
        ? 'escalated'
        : 'blocking'
      : 'valid'

    set((s) => ({
      guardAssessments: { ...s.guardAssessments, [workItemId]: assessment },
      cards: s.cards.map((c) => (c.backlogItemId === workItemId ? { ...c, guardStatus } : c)),
      guardPending: null,
    }))

    get().logAudit({
      kind: 'decision',
      actor: classificationMode === 'ai_assisted' ? 'ai:guard-classifier' : `${get().role}:you`,
      summary: `${workItemId} impact assessment: ${assessment.decision.value}`,
      outcome: assessment.decision.canProceed ? 'allowed' : 'blocked',
      projectId: item?.projectId,
    })

    return assessment
  },

  allocateAgent: async (input) => {
    const blockedItems = input.workItemIds
      .map((id) => get().cards.find((c) => c.backlogItemId === id))
      .filter((c): c is BoardCardView => Boolean(c) && (c!.guardStatus === 'blocking' || c!.guardStatus === 'escalated'))

    const result = await dispatchCommand((): CommandResult => {
      if (blockedItems.length > 0) {
        return {
          status: 'blocked',
          reason: `${blockedItems.length} work item(s) are blocked by Work Item Guard. Resolve the block or file a Human Decision Record before allocating an agent.`,
          route: 'guard',
        }
      }
      return { status: 'allowed' }
    })

    if (result.status === 'blocked') {
      get().pushToast({ tone: 'blocked', message: 'Allocation blocked', reason: result.reason })
      get().logAudit({ kind: 'command', actor: `${get().role}:you`, summary: 'Requested agent allocation', detail: result.reason, outcome: 'blocked', projectId: input.projectId })
      return { status: 'blocked', reason: result.reason }
    }

    const runId = `run-${Date.now()}`
    const status: AgentRunStatus = input.runMode === 'execute' ? 'running' : 'queued'
    const run: AgentRun = {
      id: runId,
      projectId: input.projectId,
      backlogItemId: input.workItemIds[0],
      agentType: input.agentType,
      provider: input.provider,
      model: input.model,
      status,
      runMode: input.runMode,
      startedAt: nowIso(),
      updatedAt: nowIso(),
      estCostUsd: Number((0.4 + Math.random() * 2.2).toFixed(2)),
      estTokens: Math.round(20_000 + Math.random() * 150_000),
    }
    set((s) => ({ agentRuns: [run, ...s.agentRuns] }))
    get().logAudit({
      kind: 'workflow',
      actor: `${get().role}:you`,
      summary: `Allocated ${input.agentType} (${input.provider}/${input.model}) — ${input.runMode} mode`,
      outcome: 'allowed',
      projectId: input.projectId,
    })
    get().pushToast({ tone: 'allowed', message: 'Agent allocated', reason: `${input.agentType} is now ${status}.` })
    return { status: 'allowed', runId }
  },

  promoteMemoryNode: (id) => {
    set((s) => ({
      memoryNodes: s.memoryNodes.map((m) => (m.id === id ? { ...m, reviewStatus: 'promoted' as MemoryReviewStatus } : m)),
    }))
    get().logAudit({ kind: 'decision', actor: `${get().role}:you`, summary: `Promoted memory node "${id}" to promoted`, outcome: 'allowed' })
  },
}))

export function emptyFlags() {
  return emptyImpactFlags()
}
