import { Badge } from '../neonblade-ui/badge'
import { GUARD_HEX } from '../../lib/statusColors'
import type { GuardStatus } from '../../types'

const LABEL: Record<GuardStatus, string> = {
  missing: 'Guard: missing',
  valid: 'Guard: valid',
  stale: 'Guard: stale',
  blocking: 'Guard: blocking',
  escalated: 'Guard: escalated',
}

const DOT: Record<GuardStatus, 'none' | 'solid' | 'pulse' | 'flicker'> = {
  missing: 'none',
  valid: 'none',
  stale: 'none',
  blocking: 'solid',
  escalated: 'pulse',
}

export function GuardBadge({ status, compact = false }: { status: GuardStatus; compact?: boolean }) {
  const label = LABEL[status]
  return (
    <Badge color={GUARD_HEX[status]} variant="ghost" shape="rectangle" size="xs" dot={DOT[status]}>
      {compact ? label.replace('Guard: ', '') : label}
    </Badge>
  )
}
