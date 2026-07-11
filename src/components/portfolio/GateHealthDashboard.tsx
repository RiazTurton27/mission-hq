import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppStore } from '../../store/useAppStore'
import { artifactFreshnessCounts, gateHealthByProject } from '../../lib/portfolioSelectors'
import { STATUS_HEX } from '../../lib/statusColors'
import type { GateStatus } from '../../types'

export function GateHealthDashboard() {
  const cards = useAppStore((s) => s.cards)
  const health = gateHealthByProject(cards)
  const freshness = artifactFreshnessCounts()

  const chartData = health.map((h) => ({ code: h.project.code, ...h.counts }))

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <SummaryTile label="Fresh artifacts" value={freshness.fresh} tone="text-status-passed" />
        <SummaryTile label="Stale artifacts" value={freshness.stale} tone="text-status-stale" />
        <SummaryTile label="Missing artifacts" value={freshness.missing} tone="text-status-failed" />
      </div>

      <div className="rounded-panel border border-hairline bg-elevated p-3">
        <div className="mb-2 font-mono text-micro uppercase tracking-wide text-ink-tertiary">Gate outcomes by project</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barSize={16}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262A31" vertical={false} />
            <XAxis dataKey="code" tick={{ fill: '#9CA1AC', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }} axisLine={{ stroke: '#262A31' }} tickLine={false} />
            <YAxis tick={{ fill: '#9CA1AC', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }} axisLine={{ stroke: '#262A31' }} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={{ background: '#1B1E24', border: '1px solid #262A31', borderRadius: 6, fontSize: 12 }} labelStyle={{ color: '#E8E9EC' }} />
            <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }} />
            {(Object.keys(STATUS_HEX) as GateStatus[]).map((status) => (
              <Bar key={status} dataKey={status} stackId="gate" fill={STATUS_HEX[status]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function SummaryTile({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-panel border border-hairline bg-elevated p-3">
      <div className={`font-display text-xl font-semibold ${tone}`}>{value}</div>
      <div className="font-mono text-micro uppercase tracking-wide text-ink-tertiary">{label}</div>
    </div>
  )
}
