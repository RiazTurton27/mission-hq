import type { Project } from '../types'

export const PROJECTS: Project[] = [
  {
    id: 'proj-atlas',
    code: 'ATLAS',
    name: 'Atlas Billing Platform',
    color: 'cyan',
    cesState: 'in_development',
    kpis: [
      { label: 'Cards in flight', value: '11' },
      { label: 'Gate pass rate (7d)', value: '82%' },
      { label: 'Open escalations', value: '1' },
    ],
    nextAllowedAction: 'Resolve blocked gate on ATLAS-214 before Implementation can proceed.',
    sprintName: 'Sprint 24',
    sprintDaysRemaining: 4,
  },
  {
    id: 'proj-falcon',
    code: 'FALCON',
    name: 'Falcon Mobile App',
    color: 'pink',
    cesState: 'review_and_test',
    kpis: [
      { label: 'Cards in flight', value: '7' },
      { label: 'Gate pass rate (7d)', value: '94%' },
      { label: 'Open escalations', value: '0' },
    ],
    nextAllowedAction: 'FALCON-108 ready for Deployed — awaiting observability_fitness.py run.',
    sprintName: 'Sprint 12',
    sprintDaysRemaining: 1,
  },
  {
    id: 'proj-nova',
    code: 'NOVA',
    name: 'Nova Data Pipeline',
    color: 'teal',
    cesState: 'architecture_in_progress',
    kpis: [
      { label: 'Cards in flight', value: '5' },
      { label: 'Gate pass rate (7d)', value: '61%' },
      { label: 'Open escalations', value: '2' },
    ],
    nextAllowedAction: 'NOVA-041 escalated to Decision Forum — awaiting named human decision.',
    sprintName: 'Sprint 6',
    sprintDaysRemaining: 8,
  },
]

export const PROJECT_BY_ID = Object.fromEntries(PROJECTS.map((p) => [p.id, p]))
