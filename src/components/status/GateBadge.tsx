import { Badge } from '../neonblade-ui/badge'
import { STATUS_HEX } from '../../lib/statusColors'
import type { GateStatus } from '../../types'

const LABEL: Record<GateStatus, string> = {
  passed: 'Passed',
  running: 'Running',
  failed: 'Failed',
  blocked: 'Blocked',
  stale: 'Stale',
  unknown: 'Unknown',
}

// `blocked` stays calm (solid dot, no motion) — a block is a normal part of
// the workflow here, not an alarm. `unknown` flickers because it genuinely
// is uncertain/still-loading, never a quiet pass-alike.
const DOT: Record<GateStatus, 'none' | 'solid' | 'pulse' | 'flicker'> = {
  passed: 'none',
  running: 'pulse',
  failed: 'solid',
  blocked: 'solid',
  stale: 'none',
  unknown: 'flicker',
}

export function GateBadge({ status, size = 'sm' }: { status: GateStatus; size?: 'xs' | 'sm' | 'md' }) {
  return (
    <Badge color={STATUS_HEX[status]} variant="ghost" shape="rectangle" size={size} dot={DOT[status]}>
      {LABEL[status]}
    </Badge>
  )
}
