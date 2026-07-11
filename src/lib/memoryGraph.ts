import { ARTIFACT_BY_ID, BACKLOG_ITEM_BY_ID } from '../fixtures'
import type { MemoryNode } from '../types'

export type GraphNode = { id: string; label: string; kind: 'memory' | 'artifact' | 'backlog'; x: number; y: number }
export type GraphEdge = { from: string; to: string }

// Lightweight static layout: memory nodes ring the center, their linked
// artifacts/backlog items sit further out at the same angle. Not a real
// force simulation — this is a mockup, and a static layout is enough to
// show the relationships without pulling in a physics dependency.
export function buildMemoryGraph(nodes: MemoryNode[]): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const graphNodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  const cx = 200
  const cy = 160
  const rInner = 70
  const rOuter = 150

  nodes.forEach((m, i) => {
    const angle = (2 * Math.PI * i) / Math.max(nodes.length, 1)
    const x = cx + rInner * Math.cos(angle)
    const y = cy + rInner * Math.sin(angle)
    graphNodes.push({ id: m.id, label: m.title, kind: 'memory', x, y })

    m.linkedArtifactIds.forEach((aid, j) => {
      const a = ARTIFACT_BY_ID[aid]
      if (!a) return
      const spread = angle + (j - m.linkedArtifactIds.length / 2) * 0.18
      const ax = cx + rOuter * Math.cos(spread)
      const ay = cy + rOuter * Math.sin(spread)
      const nodeId = `artifact-${aid}`
      if (!graphNodes.find((n) => n.id === nodeId)) graphNodes.push({ id: nodeId, label: a.title, kind: 'artifact', x: ax, y: ay })
      edges.push({ from: m.id, to: nodeId })
    })

    m.linkedBacklogItemIds.forEach((bid, j) => {
      const item = BACKLOG_ITEM_BY_ID[bid]
      if (!item) return
      const spread = angle + 0.3 + (j - m.linkedBacklogItemIds.length / 2) * 0.18
      const bx = cx + rOuter * Math.cos(spread)
      const by = cy + rOuter * Math.sin(spread)
      const nodeId = `backlog-${bid}`
      if (!graphNodes.find((n) => n.id === nodeId)) graphNodes.push({ id: nodeId, label: item.title, kind: 'backlog', x: bx, y: by })
      edges.push({ from: m.id, to: nodeId })
    })
  })

  return { nodes: graphNodes, edges }
}
