import type { ImpactLens } from '../types'

export type AiGuardSuggestion = {
  flags: Partial<Record<ImpactLens, boolean>>
  confidence: Partial<Record<ImpactLens, number>>
  why: Partial<Record<ImpactLens, string>>
  clarifyingQuestions: string[]
}

const SUGGESTIONS: Record<string, AiGuardSuggestion> = {
  'bi-atlas-214': {
    flags: { requirementsImpact: true },
    confidence: { requirementsImpact: 0.81 },
    why: { requirementsImpact: 'The PRD describes three dunning emails but no suspension behavior — this reads like new requirements, not an implementation detail.' },
    clarifyingQuestions: ['Should the day-14 suspend be reversible by support without a full guard re-run?'],
  },
  'bi-nova-041': {
    flags: { architectureImpact: true, platformImpact: true, dataImpact: true },
    confidence: { architectureImpact: 0.92, platformImpact: 0.74, dataImpact: 0.68 },
    why: {
      architectureImpact: 'Swapping the ingest transport (polling → event stream) changes a core data-flow boundary described in the parent ADR.',
      platformImpact: 'Streaming infra likely needs new consumer group provisioning that the current platform footprint may not have budgeted for.',
      dataImpact: 'A cutover window implies an in-flight-data handling decision that touches retention/ordering guarantees.',
    },
    clarifyingQuestions: [
      'Is there a rollback path if the streaming consumer falls behind during cutover?',
      'Who owns confirming platform capacity before this is scheduled?',
    ],
  },
  'bi-falcon-101': {
    flags: {},
    confidence: {},
    why: {},
    clarifyingQuestions: ['Does the fallback-to-passcode path need its own acceptance criterion, or is it covered by the existing PRD?'],
  },
}

const FALLBACK: AiGuardSuggestion = {
  flags: {},
  confidence: {},
  why: {},
  clarifyingQuestions: ['No strong signal either way from the linked artifacts — worth a human skim before accepting the default.'],
}

export function suggestGuardFlags(workItemId: string): AiGuardSuggestion {
  return SUGGESTIONS[workItemId] ?? FALLBACK
}
