// Mock data contracts. Shapes marked "§6" are verbatim from the Mission HQ
// build spec so a real API can be swapped in later without restructuring
// components.

export type Priority = 'low' | 'medium' | 'high' | 'critical'

export type ItemType =
  | 'idea'
  | 'feature'
  | 'epic'
  | 'user_story'
  | 'task'
  | 'bug'
  | 'research'
  | 'condition'
  | 'risk'

export type BacklogWorkflowState =
  | 'ideas'
  | 'discovery'
  | 'requirements'
  | 'proposal'
  | 'validation'
  | 'design'
  | 'ready_for_build'
  | 'in_development'
  | 'review_and_test'
  | 'release'
  | 'done'
  | 'parked'
  | 'rejected'

export const BACKLOG_STAGES: { id: BacklogWorkflowState; label: string }[] = [
  { id: 'ideas', label: 'Ideas' },
  { id: 'discovery', label: 'Discovery' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'proposal', label: 'Proposal' },
  { id: 'validation', label: 'Validation' },
  { id: 'design', label: 'Design' },
  { id: 'ready_for_build', label: 'Ready for Build' },
  { id: 'in_development', label: 'In Development' },
  { id: 'review_and_test', label: 'Review & Test' },
  { id: 'release', label: 'Release' },
  { id: 'done', label: 'Done' },
  { id: 'parked', label: 'Parked' },
  { id: 'rejected', label: 'Rejected' },
]

// §6
export type BacklogItem = {
  id: string
  projectId: string
  parentId?: string
  itemType: ItemType
  title: string
  description?: string
  workflowState: BacklogWorkflowState
  priority: Priority
  linkedArtifactIds: string[]
  assignedAgentId?: string
  assignedHumanId?: string
  evidenceRefs: string[]
  memoryNodeIds: string[]
  points?: number
  tags: string[]
  acceptanceCriteria?: string[]
  guardStatus: GuardStatus
  createdAt: string
  updatedAt: string
}

export type KanbanColumnId = 'backlog' | 'stories' | 'specification' | 'implementation' | 'testing' | 'deployed'

export const KANBAN_COLUMNS: {
  id: KanbanColumnId
  label: string
  sublabel: string
  gateScript: string | null
  meaning: string
}[] = [
  {
    id: 'backlog',
    label: 'Backlog',
    sublabel: 'Global backlog item',
    gateScript: null,
    meaning: 'Raw backlog item — idea, feature, epic, or risk not yet broken into a story',
  },
  {
    id: 'stories',
    label: 'Stories',
    sublabel: 'Broken down from feature',
    gateScript: null,
    meaning: 'Story exists, not yet in a gated stage',
  },
  {
    id: 'specification',
    label: 'Specification',
    sublabel: 'Gate: spec_coverage.py',
    gateScript: 'spec_coverage.py',
    meaning: 'Enough spec coverage for implementation planning',
  },
  {
    id: 'implementation',
    label: 'Implementation',
    sublabel: 'Gate: solid_fitness.py',
    gateScript: 'solid_fitness.py',
    meaning: 'Meets code structure / SOLID fitness checks',
  },
  {
    id: 'testing',
    label: 'Testing',
    sublabel: 'Gate: test_orchestrator.py',
    gateScript: 'test_orchestrator.py',
    meaning: 'Tests running or complete',
  },
  {
    id: 'deployed',
    label: 'Deployed',
    sublabel: 'Gate: deploy + observability_fitness.py',
    gateScript: 'observability_fitness.py',
    meaning: 'Deployment + observability checks support release confidence',
  },
]

export type GateStatus = 'passed' | 'running' | 'failed' | 'blocked' | 'stale' | 'unknown'

// §6
export type GateRunSummary = {
  gateName: string
  status: GateStatus
  lastRunAt?: string
  evidenceRef?: string
  summary?: string
}

export type GuardStatus = 'missing' | 'valid' | 'stale' | 'blocking' | 'escalated'

// §6
export type BoardCardView = {
  id: string
  backlogItemId: string
  projectId: string
  projectCode: string
  title: string
  story?: string
  points?: number
  priority: Priority
  tags: string[]
  column: KanbanColumnId
  guardStatus: GuardStatus
  gate?: GateRunSummary
  owner?: string
}

export type ImpactDecisionValue =
  | 'inherit_parent_governance'
  | 'inherit_with_conditions'
  | 'requires_feature_review'
  | 'requires_prd_refinement'
  | 'requires_validation_recheck'
  | 'requires_architecture_review'
  | 'requires_security_review'
  | 'requires_platform_review'
  | 'requires_release_review'
  | 'requires_full_revalidation'
  | 'escalate_to_human'
  | 'reject_progression'

// §6
export type WorkItemImpactAssessment = {
  artifactType: 'WorkItemImpactAssessment'
  artifactVersion: string
  workItemId: string
  classificationMode: 'manual' | 'ai_assisted'
  decision: {
    value: ImpactDecisionValue
    workflowAction: string
    nextAgent?: string
    canProceed: boolean
  }
  impactFlags: ImpactFlags
  inheritedArtifacts: string[]
  findings: {
    blocking: string[]
    conditional: string[]
    advisory: string[]
  }
  tasksToCreate: string[]
  createdAt: string
  assessedBy?: string
}

export type ImpactLens =
  | 'scopeImpact'
  | 'requirementsImpact'
  | 'architectureImpact'
  | 'securityImpact'
  | 'platformImpact'
  | 'dataImpact'
  | 'integrationImpact'
  | 'releaseImpact'

export type ImpactFlags = Record<ImpactLens, boolean>

export const IMPACT_LENSES: { id: ImpactLens; label: string; trigger: string; decision: ImpactDecisionValue }[] = [
  {
    id: 'scopeImpact',
    label: 'Scope',
    trigger: 'Work grows or shrinks the feature boundary beyond what the parent artifact described.',
    decision: 'requires_feature_review',
  },
  {
    id: 'requirementsImpact',
    label: 'Requirements',
    trigger: 'Acceptance criteria or requirements text needs to change to cover this work.',
    decision: 'requires_prd_refinement',
  },
  {
    id: 'architectureImpact',
    label: 'Architecture',
    trigger: 'Introduces or changes a component boundary, data flow, or technical dependency.',
    decision: 'requires_architecture_review',
  },
  {
    id: 'securityImpact',
    label: 'Security',
    trigger: 'Touches auth, secrets, PII, external trust boundaries, or attack surface.',
    decision: 'requires_security_review',
  },
  {
    id: 'platformImpact',
    label: 'Platform',
    trigger: 'Affects infra, deployment topology, scaling, or shared platform services.',
    decision: 'requires_platform_review',
  },
  {
    id: 'dataImpact',
    label: 'Data',
    trigger: 'Changes schema, retention, migration, or data ownership.',
    decision: 'requires_full_revalidation',
  },
  {
    id: 'integrationImpact',
    label: 'Integration',
    trigger: 'Adds or changes a contract with another service, team, or third party.',
    decision: 'requires_validation_recheck',
  },
  {
    id: 'releaseImpact',
    label: 'Release',
    trigger: 'Changes rollout strategy, feature-flag posture, or release timing/risk.',
    decision: 'requires_release_review',
  },
]

export type ArtifactFreshness = 'fresh' | 'stale' | 'missing'

export type Artifact = {
  id: string
  projectId: string
  cesStage: string
  artifactType: string
  title: string
  version: string
  freshness: ArtifactFreshness
  status: 'latest_valid' | 'superseded' | 'stale' | 'missing'
  producedAt: string
  supersededBy?: string
}

export type Role = 'viewer' | 'operator' | 'product_owner' | 'engineering_lead' | 'security_platform_lead' | 'admin'

export const ROLES: { id: Role; label: string }[] = [
  { id: 'viewer', label: 'Viewer' },
  { id: 'operator', label: 'Operator' },
  { id: 'product_owner', label: 'Product Owner' },
  { id: 'engineering_lead', label: 'Engineering Lead' },
  { id: 'security_platform_lead', label: 'Security/Platform Lead' },
  { id: 'admin', label: 'Admin' },
]

export type ProjectColor = 'cyan' | 'pink' | 'teal' | 'fuchsia' | 'lime' | 'periwinkle'

export type Project = {
  id: string
  code: string
  name: string
  color: ProjectColor
  cesState: string
  kpis: { label: string; value: string }[]
  nextAllowedAction: string
  sprintName: string
  sprintDaysRemaining: number
}

export type ModelProvider = 'openai' | 'anthropic' | 'google' | 'local' | 'custom'

export type AgentRunStatus = 'queued' | 'running' | 'paused' | 'completed' | 'failed'

export type AgentRun = {
  id: string
  projectId: string
  backlogItemId?: string
  agentType: string
  provider: ModelProvider
  model: string
  status: AgentRunStatus
  runMode: 'draft' | 'review-only' | 'execute'
  startedAt: string
  updatedAt: string
  estCostUsd: number
  estTokens: number
}

export type MemoryReviewStatus = 'draft' | 'reviewed' | 'promoted'

export type MemoryNode = {
  id: string
  title: string
  body: string
  source: 'artifact' | 'transcript' | 'manual'
  confidence: number
  reviewStatus: MemoryReviewStatus
  linkedArtifactIds: string[]
  linkedBacklogItemIds: string[]
  createdAt: string
}

export type AuditEventKind = 'command' | 'decision' | 'workflow'

export type AuditEvent = {
  id: string
  kind: AuditEventKind
  actor: string
  summary: string
  detail?: string
  outcome: 'allowed' | 'blocked' | 'info'
  timestamp: string
  projectId?: string
}

export type HumanDecisionRecord = {
  owner: string
  rationale: string
  acceptedRisk: string
  expiry: string
  overriddenAction: string
  targetId: string
  timestamp: string
}

export type CommandResult =
  | { status: 'allowed' }
  | { status: 'blocked'; reason: string; route?: string }

export type TerminalSessionKind = 'project' | 'agent' | 'task' | 'build_test' | 'audit'

export type TerminalSession = {
  id: string
  kind: TerminalSessionKind
  label: string
  linkedId?: string
  linkedLabel?: string
  readOnly: boolean
}
