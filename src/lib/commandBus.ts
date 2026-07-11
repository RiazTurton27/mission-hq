import type { CommandResult } from '../types'

// Every state-changing interaction in Mission HQ routes through here. Nothing
// mutates the store directly — a caller supplies an `evaluate` function that
// decides allowed/blocked, and dispatchCommand wraps it in a simulated
// command round-trip (pending delay, then a settled result). This is the
// seam a real API swaps into later without touching any component.

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function dispatchCommand(evaluate: () => CommandResult, opts?: { minMs?: number; maxMs?: number }): Promise<CommandResult> {
  const min = opts?.minMs ?? 350
  const max = opts?.maxMs ?? 850
  await delay(min + Math.random() * (max - min))
  return evaluate()
}
