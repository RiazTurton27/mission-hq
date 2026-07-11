import { buildMemoryGraph } from '../../lib/memoryGraph'
import type { MemoryNode } from '../../types'

const KIND_COLOR: Record<string, string> = {
  memory: '#7C5CFF',
  artifact: '#22D3EE',
  backlog: '#84CC16',
}

export function MemoryGraph({ nodes }: { nodes: MemoryNode[] }) {
  const { nodes: graphNodes, edges } = buildMemoryGraph(nodes)

  if (graphNodes.length === 0) {
    return <div className="p-4 text-sm text-ink-tertiary">No memory relationships to graph yet.</div>
  }

  return (
    <div className="rounded-panel border border-hairline bg-void p-2">
      <svg viewBox="0 0 400 320" className="h-80 w-full">
        {edges.map((e, i) => {
          const from = graphNodes.find((n) => n.id === e.from)
          const to = graphNodes.find((n) => n.id === e.to)
          if (!from || !to) return null
          return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#262A31" strokeWidth={1} />
        })}
        {graphNodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={n.kind === 'memory' ? 6 : 4} fill={KIND_COLOR[n.kind]} opacity={n.kind === 'memory' ? 1 : 0.7} />
            <text x={n.x + 8} y={n.y + 3} fontSize={8} fontFamily="JetBrains Mono, monospace" fill="#9CA1AC">
              {n.label.length > 26 ? `${n.label.slice(0, 26)}…` : n.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex gap-3 border-t border-hairline px-2 pt-2 font-mono text-micro text-ink-tertiary">
        <Legend color={KIND_COLOR.memory} label="memory node" />
        <Legend color={KIND_COLOR.artifact} label="artifact" />
        <Legend color={KIND_COLOR.backlog} label="backlog item" />
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}
