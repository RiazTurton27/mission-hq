import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { PageLayout } from '../components/layout/PageLayout'
import { TriageQueue } from '../components/portfolio/TriageQueue'
import { GateHealthDashboard } from '../components/portfolio/GateHealthDashboard'
import { SpendPanel } from '../components/portfolio/SpendPanel'
import { DecisionForumQueue } from '../components/portfolio/DecisionForumQueue'
import { TerminalDock } from '../components/terminal/TerminalDock'
import { useAppStore } from '../store/useAppStore'
import { PROJECT_BY_ID } from '../fixtures'
import { terminalSessionsForPortfolio } from '../fixtures/terminalSessions'
import type { TerminalSession } from '../types'

export function PortfolioPage() {
  const agentRuns = useAppStore((s) => s.agentRuns)
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [terminalExpanded, setTerminalExpanded] = useState(false)

  const sessions = useMemo<TerminalSession[]>(() => {
    const base = terminalSessionsForPortfolio()
    const agentSessions: TerminalSession[] = agentRuns
      .filter((r) => r.status === 'running' || r.status === 'paused')
      .map((r) => ({
        id: `term-agent-${r.id}`,
        kind: 'agent',
        label: `${PROJECT_BY_ID[r.projectId]?.code ?? '—'} · ${r.agentType}`,
        linkedId: r.id,
        linkedLabel: r.backlogItemId,
        readOnly: false,
      }))
    return [base[0], ...agentSessions, base[1]]
  }, [agentRuns])

  return (
    <PageLayout title="Portfolio Command Console" subtitle="Cross-project view">
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="flex flex-col gap-4">
            <section>
              <h2 className="mb-2 font-display text-sm font-semibold text-ink-primary">Gate health &amp; artifact freshness</h2>
              <GateHealthDashboard />
            </section>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card title="Blocked-item triage">
                <TriageQueue />
              </Card>
              <Card title="Decision forum queue">
                <DecisionForumQueue />
              </Card>
              <Card title="Model usage & spend">
                <SpendPanel />
              </Card>
            </div>
          </div>
        </div>

        <TerminalDock
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelect={setActiveSessionId}
          expanded={terminalExpanded}
          onToggle={() => setTerminalExpanded((v) => !v)}
        />
      </div>
    </PageLayout>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col rounded-panel border border-hairline bg-surface p-3">
      <h2 className="mb-2 font-display text-sm font-semibold text-ink-primary">{title}</h2>
      <div className="max-h-96 overflow-y-auto">{children}</div>
    </section>
  )
}
