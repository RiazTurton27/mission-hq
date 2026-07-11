import { ARTIFACTS, PROJECTS } from '../fixtures'
import type { AgentRun, BoardCardView, GateStatus } from '../types'

export function gateHealthByProject(cards: BoardCardView[]) {
  return PROJECTS.map((p) => {
    const projectCards = cards.filter((c) => c.projectId === p.id && c.gate)
    const counts: Record<GateStatus, number> = { passed: 0, running: 0, failed: 0, blocked: 0, stale: 0, unknown: 0 }
    projectCards.forEach((c) => {
      if (c.gate) counts[c.gate.status]++
    })
    return { project: p, counts, total: projectCards.length }
  })
}

export function artifactFreshnessCounts() {
  const counts = { fresh: 0, stale: 0, missing: 0 }
  ARTIFACTS.forEach((a) => counts[a.freshness]++)
  return counts
}

export function spendByProvider(agentRuns: AgentRun[]) {
  const map = new Map<string, { provider: string; cost: number; tokens: number; runs: number }>()
  agentRuns.forEach((r) => {
    const cur = map.get(r.provider) ?? { provider: r.provider, cost: 0, tokens: 0, runs: 0 }
    cur.cost += r.estCostUsd
    cur.tokens += r.estTokens
    cur.runs += 1
    map.set(r.provider, cur)
  })
  return [...map.values()].sort((a, b) => b.cost - a.cost)
}
