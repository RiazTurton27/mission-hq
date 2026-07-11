import type { TerminalSessionKind } from '../types'

const LINES: Record<TerminalSessionKind, string[]> = {
  project: [
    '[workflow] backlog sync complete — 14 items refreshed',
    '[gate] spec_coverage.py queued for ATLAS-214',
    '[artifact] Atlas Billing PRD v3 registered',
    '[workflow] sprint 24 burndown: 34/58 pts complete',
  ],
  agent: [
    'Reading src/billing/ledger.ts',
    'Reading src/billing/currency.ts',
    'Planning: extract currency-aware amount type',
    'Writing src/billing/money.ts',
    'Running unit tests… 18 passed, 0 failed',
    'Applying edit to src/billing/invoice.ts',
  ],
  task: [
    '[task] acceptance criterion 1/2 verified',
    '[task] linked artifact freshness check: fresh',
    '[task] evidence ref attached',
  ],
  build_test: [
    '$ pnpm --filter @ces/atlas build',
    'vite build v6.4.3 building for production...',
    '✓ 214 modules transformed',
    '$ pnpm --filter @ces/atlas test',
    'PASS  src/billing/money.test.ts (12 tests)',
    'PASS  src/billing/invoice.test.ts (7 tests)',
  ],
  audit: [
    '[audit] operator:you requested move ATLAS-214 → Implementation — BLOCKED',
    '[audit] ai:guard-classifier assessed NOVA-041 — escalate_to_human',
    '[audit] agent:codegen-atlas started run-atlas-207',
  ],
}

const cursor: Record<string, number> = {}

export function nextLine(sessionId: string, kind: TerminalSessionKind): string {
  const pool = LINES[kind]
  const i = cursor[sessionId] ?? 0
  cursor[sessionId] = (i + 1) % pool.length
  return pool[i]
}

export function seedLines(kind: TerminalSessionKind): string[] {
  return LINES[kind].slice(0, 2)
}
