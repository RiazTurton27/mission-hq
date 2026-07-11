import type { TerminalSession } from '../types'

export function terminalSessionsForProject(projectId: string, projectCode: string): TerminalSession[] {
  return [
    { id: `term-project-${projectId}`, kind: 'project', label: `${projectCode} project`, readOnly: false },
    { id: `term-build-${projectId}`, kind: 'build_test', label: `${projectCode} build/test`, readOnly: false },
    { id: `term-audit-${projectId}`, kind: 'audit', label: `${projectCode} audit`, readOnly: true },
  ]
}

export function terminalSessionsForPortfolio(): TerminalSession[] {
  return [
    { id: 'term-portfolio', kind: 'project', label: 'Portfolio', readOnly: false },
    { id: 'term-portfolio-audit', kind: 'audit', label: 'Portfolio audit', readOnly: true },
  ]
}

export function terminalSessionForAgentRun(runId: string, agentType: string, backlogItemId?: string): TerminalSession {
  return {
    id: `term-agent-${runId}`,
    kind: 'agent',
    label: agentType,
    linkedId: runId,
    linkedLabel: backlogItemId,
    readOnly: false,
  }
}

export function terminalSessionForTask(backlogItemId: string, title: string): TerminalSession {
  return {
    id: `term-task-${backlogItemId}`,
    kind: 'task',
    label: title,
    linkedId: backlogItemId,
    readOnly: false,
  }
}
