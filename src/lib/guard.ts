// Deterministic Work Item Scope & Impact Guard, per build-spec §4.4.
// Pure function: same inputs always produce the same decision. The AI-assisted
// mode only changes how impactFlags get proposed before they reach this
// function — the decision table itself never branches on classificationMode.

import { IMPACT_LENSES } from '../types'
import type { ArtifactFreshness, HumanDecisionRecord, ImpactFlags, ImpactDecisionValue, WorkItemImpactAssessment } from '../types'

// Highest-risk lens wins when more than one flag is set, since the routed
// decision can only carry one primary "next agent."
const LENS_PRIORITY: (keyof ImpactFlags)[] = [
  'securityImpact',
  'architectureImpact',
  'platformImpact',
  'dataImpact',
  'integrationImpact',
  'releaseImpact',
  'requirementsImpact',
  'scopeImpact',
]

const NEXT_AGENT_BY_DECISION: Partial<Record<ImpactDecisionValue, string>> = {
  requires_feature_review: 'product-owner-agent',
  requires_prd_refinement: 'requirements-agent',
  requires_validation_recheck: 'validation-agent',
  requires_architecture_review: 'architecture-agent',
  requires_security_review: 'security-agent',
  requires_platform_review: 'platform-agent',
  requires_release_review: 'release-agent',
  requires_full_revalidation: 'validation-agent',
}

export type GuardInput = {
  workItemId: string
  classificationMode: 'manual' | 'ai_assisted'
  flags: ImpactFlags
  parentFreshness: ArtifactFreshness
  inheritedArtifacts: string[]
  hasNonBlockingObligations: boolean
  assessedBy: string
  now?: string
}

export function computeGuardDecision(input: GuardInput): WorkItemImpactAssessment {
  const now = input.now ?? '2026-07-10T12:00:00Z'

  if (input.parentFreshness !== 'fresh') {
    return {
      artifactType: 'WorkItemImpactAssessment',
      artifactVersion: 'v1',
      workItemId: input.workItemId,
      classificationMode: input.classificationMode,
      decision: {
        value: 'requires_full_revalidation',
        workflowAction: 'block_progression',
        nextAgent: 'validation-agent',
        canProceed: false,
      },
      impactFlags: input.flags,
      inheritedArtifacts: input.inheritedArtifacts,
      findings: {
        blocking: [
          input.parentFreshness === 'missing'
            ? 'Parent artifact is missing — governance cannot be inherited from nothing.'
            : 'Parent artifact is stale — its governance no longer covers current work.',
        ],
        conditional: [],
        advisory: [],
      },
      tasksToCreate: ['Revalidate parent artifact before this item can proceed'],
      createdAt: now,
      assessedBy: input.assessedBy,
    }
  }

  const activeLenses = LENS_PRIORITY.filter((lens) => input.flags[lens])

  if (activeLenses.length === 0) {
    if (input.hasNonBlockingObligations) {
      return {
        artifactType: 'WorkItemImpactAssessment',
        artifactVersion: 'v1',
        workItemId: input.workItemId,
        classificationMode: input.classificationMode,
        decision: {
          value: 'inherit_with_conditions',
          workflowAction: 'proceed_with_conditions',
          canProceed: true,
        },
        impactFlags: input.flags,
        inheritedArtifacts: input.inheritedArtifacts,
        findings: { blocking: [], conditional: ['Non-blocking obligations from parent carry forward.'], advisory: [] },
        tasksToCreate: [],
        createdAt: now,
        assessedBy: input.assessedBy,
      }
    }
    return {
      artifactType: 'WorkItemImpactAssessment',
      artifactVersion: 'v1',
      workItemId: input.workItemId,
      classificationMode: input.classificationMode,
      decision: { value: 'inherit_parent_governance', workflowAction: 'proceed', canProceed: true },
      impactFlags: input.flags,
      inheritedArtifacts: input.inheritedArtifacts,
      findings: { blocking: [], conditional: [], advisory: [] },
      tasksToCreate: [],
      createdAt: now,
      assessedBy: input.assessedBy,
    }
  }

  const primaryLens = activeLenses[0]
  const lensDef = IMPACT_LENSES.find((l) => l.id === primaryLens)!
  const decisionValue = lensDef.decision
  const otherLenses = activeLenses.slice(1).map((l) => IMPACT_LENSES.find((x) => x.id === l)!.label)

  return {
    artifactType: 'WorkItemImpactAssessment',
    artifactVersion: 'v1',
    workItemId: input.workItemId,
    classificationMode: input.classificationMode,
    decision: {
      value: decisionValue,
      workflowAction: 'route_to_specialist_review',
      nextAgent: NEXT_AGENT_BY_DECISION[decisionValue],
      canProceed: false,
    },
    impactFlags: input.flags,
    inheritedArtifacts: input.inheritedArtifacts,
    findings: {
      blocking: [`${lensDef.label} impact flagged: ${lensDef.trigger}`],
      conditional: otherLenses.map((label) => `${label} impact also flagged — review may fold in once ${lensDef.label} clears.`),
      advisory: [],
    },
    tasksToCreate: [`Open ${lensDef.label.toLowerCase()} review for this work item`],
    createdAt: now,
    assessedBy: input.assessedBy,
  }
}

export function emptyImpactFlags(): ImpactFlags {
  return {
    scopeImpact: false,
    requirementsImpact: false,
    architectureImpact: false,
    securityImpact: false,
    platformImpact: false,
    dataImpact: false,
    integrationImpact: false,
    releaseImpact: false,
  }
}

export function validateHumanDecisionRecord(hdr: Partial<HumanDecisionRecord>): string[] {
  const missing: string[] = []
  if (!hdr.owner?.trim()) missing.push('Owner is required')
  if (!hdr.rationale?.trim()) missing.push('Rationale is required')
  if (!hdr.acceptedRisk?.trim()) missing.push('Accepted risk is required')
  if (!hdr.expiry?.trim()) missing.push('Expiry is required')
  return missing
}
