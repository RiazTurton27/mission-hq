import type { GateStatus, GuardStatus } from '../types'

// Raw hex values for contexts that can't consume Tailwind classes (Recharts
// fills, the neonblade Badge's `color` prop, inline SVG). Keep these in sync
// with the `status`/`beacon` entries in tailwind.config.js.
export const STATUS_HEX: Record<GateStatus, string> = {
  passed: '#34D399',
  running: '#38BDF8',
  failed: '#EF4444',
  blocked: '#FB923C',
  stale: '#C9A227',
  unknown: '#71717A',
}

export const GUARD_HEX: Record<GuardStatus, string> = {
  missing: '#6B7280',
  valid: '#34D399',
  stale: '#C9A227',
  blocking: '#FB923C',
  escalated: '#7C5CFF',
}

export const BEACON_HEX = '#7C5CFF'
