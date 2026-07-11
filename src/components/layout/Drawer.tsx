import { useEffect } from 'react'
import type { ReactNode } from 'react'

export function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  width = 480,
  children,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  eyebrow?: ReactNode
  width?: number
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 motion-reduce:transition-none"
      />
      <div
        className="relative h-full overflow-y-auto border-l border-hairline bg-surface shadow-drawer motion-reduce:transition-none"
        style={{ width, maxWidth: '92vw' }}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-hairline bg-surface px-5 py-4">
          <div className="min-w-0">
            {eyebrow && <div className="mb-1 font-mono text-micro uppercase tracking-wide text-ink-tertiary">{eyebrow}</div>}
            <div className="truncate font-display text-base font-semibold text-ink-primary">{title}</div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-chip border border-hairline px-2 py-1 text-ink-tertiary hover:border-hairline-strong hover:text-ink-primary"
            aria-label="Close"
          >
            Esc
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  )
}
