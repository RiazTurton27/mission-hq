import type { Role } from '../types'

export type Action =
  | 'move_card'
  | 'quick_add_card'
  | 'delete_card'
  | 'allocate_agent'
  | 'edit_guard_flags'
  | 'override_guard'
  | 'override_gate'
  | 'promote_memory'

const MATRIX: Record<Role, Set<Action>> = {
  viewer: new Set([]),
  operator: new Set(['move_card', 'quick_add_card', 'allocate_agent', 'edit_guard_flags', 'promote_memory']),
  product_owner: new Set(['quick_add_card', 'edit_guard_flags', 'promote_memory']),
  engineering_lead: new Set([
    'move_card',
    'quick_add_card',
    'delete_card',
    'allocate_agent',
    'edit_guard_flags',
    'override_guard',
    'override_gate',
    'promote_memory',
  ]),
  security_platform_lead: new Set(['edit_guard_flags', 'override_guard', 'override_gate', 'promote_memory']),
  admin: new Set([
    'move_card',
    'quick_add_card',
    'delete_card',
    'allocate_agent',
    'edit_guard_flags',
    'override_guard',
    'override_gate',
    'promote_memory',
  ]),
}

export function canPerform(role: Role, action: Action): boolean {
  return MATRIX[role]?.has(action) ?? false
}
