import { useAppStore } from '../../store/useAppStore'

const TONE_CLASSES: Record<string, string> = {
  blocked: 'border-status-blocked/40 bg-elevated',
  allowed: 'border-status-passed/40 bg-elevated',
  info: 'border-beacon/40 bg-elevated',
}

// Blocked is a normal part of the workflow, not an error — the toast for a
// blocked command reads calm and informative, not alarm-red.
export function ToastStack() {
  const toasts = useAppStore((s) => s.toasts)
  const dismiss = useAppStore((s) => s.dismissToast)

  if (!toasts.length) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`rounded-panel border px-3 py-2.5 text-sm shadow-drawer ${TONE_CLASSES[t.tone]}`}>
          <div className="flex items-start justify-between gap-2">
            <span className="font-medium text-ink-primary">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="text-ink-tertiary hover:text-ink-primary" aria-label="Dismiss">
              ×
            </button>
          </div>
          {t.reason && <p className="mt-1 text-ink-secondary">{t.reason}</p>}
        </div>
      ))}
    </div>
  )
}
