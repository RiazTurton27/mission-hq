import { useAppStore } from '../../store/useAppStore'
import { spendByProvider } from '../../lib/portfolioSelectors'
import type { ModelProvider } from '../../types'

const PROVIDER_HEALTH: Record<ModelProvider, 'operational' | 'degraded' | 'down'> = {
  anthropic: 'operational',
  openai: 'operational',
  google: 'degraded',
  local: 'operational',
  custom: 'operational',
}

const HEALTH_DOT: Record<string, string> = {
  operational: 'bg-status-passed',
  degraded: 'bg-status-stale',
  down: 'bg-status-failed',
}

export function SpendPanel() {
  const agentRuns = useAppStore((s) => s.agentRuns)
  const rows = spendByProvider(agentRuns)
  const totalCost = rows.reduce((sum, r) => sum + r.cost, 0)
  const totalTokens = rows.reduce((sum, r) => sum + r.tokens, 0)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-4">
        <div>
          <div className="font-display text-xl font-semibold text-ink-primary">${totalCost.toFixed(2)}</div>
          <div className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">estimated spend (7d)</div>
        </div>
        <div>
          <div className="font-display text-xl font-semibold text-ink-primary">{(totalTokens / 1000).toFixed(0)}k</div>
          <div className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">tokens</div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {rows.map((r) => {
          const health = PROVIDER_HEALTH[r.provider as ModelProvider] ?? 'operational'
          const pct = totalCost > 0 ? (r.cost / totalCost) * 100 : 0
          return (
            <div key={r.provider} className="rounded-chip border border-hairline bg-elevated px-3 py-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-ink-primary">
                  <span className={`h-1.5 w-1.5 rounded-full ${HEALTH_DOT[health]}`} />
                  {r.provider}
                </span>
                <span className="font-mono text-micro text-ink-tertiary">
                  ${r.cost.toFixed(2)} · {r.runs} run{r.runs !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-void">
                <div className="h-full rounded-full bg-beacon" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
