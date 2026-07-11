import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { PROJECT_BY_ID } from '../fixtures'
import { terminalSessionForAgentRun, terminalSessionsForProject } from '../fixtures/terminalSessions'
import { useAppStore } from '../store/useAppStore'
import { PageLayout } from '../components/layout/PageLayout'
import { KanbanBoard } from '../components/kanban/KanbanBoard'
import { OverviewHeader } from '../components/project/OverviewHeader'
import { BacklogStageList } from '../components/project/BacklogStageList'
import { ArtifactTimeline } from '../components/project/ArtifactTimeline'
import { AgentCardList } from '../components/project/AgentCardList'
import { TerminalDock } from '../components/terminal/TerminalDock'
import { MemoryPanel } from '../components/memory/MemoryPanel'

const TABS = [
  { id: 'board', label: 'Board' },
  { id: 'backlog', label: 'Backlog' },
  { id: 'artifacts', label: 'Artifacts' },
  { id: 'agents', label: 'Agents' },
  { id: 'memory', label: 'Memory' },
] as const

type TabId = (typeof TABS)[number]['id']

export function ProjectPage() {
  const { projectId } = useParams()
  const project = projectId ? PROJECT_BY_ID[projectId] : undefined
  const setActiveProjectId = useAppStore((s) => s.setActiveProjectId)
  const agentRuns = useAppStore((s) => s.agentRuns)

  const [tab, setTab] = useState<TabId>('board')
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [terminalExpanded, setTerminalExpanded] = useState(false)

  useEffect(() => {
    if (projectId) setActiveProjectId(projectId)
  }, [projectId, setActiveProjectId])

  const sessions = useMemo(() => {
    if (!project) return []
    const base = terminalSessionsForProject(project.id, project.code)
    const agentSessions = agentRuns
      .filter((r) => r.projectId === project.id && (r.status === 'running' || r.status === 'paused'))
      .map((r) => terminalSessionForAgentRun(r.id, r.agentType, r.backlogItemId))
    return [...base.slice(0, 1), ...agentSessions, ...base.slice(1)]
  }, [project, agentRuns])

  if (!project) {
    return (
      <PageLayout title="Project not found">
        <div className="p-6 text-ink-secondary">No project matches this id.</div>
      </PageLayout>
    )
  }

  function openAgentTerminal(runId: string) {
    const run = agentRuns.find((r) => r.id === runId)
    if (!run) return
    setActiveSessionId(terminalSessionForAgentRun(run.id, run.agentType, run.backlogItemId).id)
    setTerminalExpanded(true)
  }

  return (
    <PageLayout title={project.name} subtitle={project.cesState}>
      <div className="flex h-full flex-col">
        <OverviewHeader project={project} />

        <div className="flex items-center gap-1 border-b border-hairline px-4 py-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-chip px-2.5 py-1 text-sm ${
                tab === t.id ? 'bg-beacon/15 text-beacon' : 'text-ink-tertiary hover:text-ink-secondary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {tab === 'board' && <KanbanBoard defaultProjectId={project.id} />}
          {tab === 'backlog' && <BacklogStageList projectId={project.id} />}
          {tab === 'artifacts' && <ArtifactTimeline projectId={project.id} />}
          {tab === 'agents' && <AgentCardList projectId={project.id} onOpenTerminal={openAgentTerminal} />}
          {tab === 'memory' && <MemoryPanel projectId={project.id} />}
        </div>

        <TerminalDock
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelect={setActiveSessionId}
          expanded={terminalExpanded}
          onToggle={() => setTerminalExpanded((v) => !v)}
          projectId={project.id}
        />
      </div>
    </PageLayout>
  )
}
