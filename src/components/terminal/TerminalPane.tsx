import { useEffect, useRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import { nextLine, seedLines } from '../../lib/terminalStream'
import type { TerminalSessionKind } from '../../types'

export function TerminalPane({ sessionId, kind, paused }: { sessionId: string; kind: TerminalSessionKind; paused?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const termRef = useRef<Terminal | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const term = new Terminal({
      convertEol: true,
      fontFamily: '"JetBrains Mono", ui-monospace, monospace',
      fontSize: 12,
      cursorBlink: !paused,
      disableStdin: true,
      theme: {
        background: '#0A0B0D',
        foreground: '#E8E9EC',
        cursor: '#7C5CFF',
        selectionBackground: 'rgba(124,92,255,0.35)',
        black: '#0A0B0D',
        brightBlack: '#6B7280',
        red: '#EF4444',
        green: '#34D399',
        yellow: '#C9A227',
        blue: '#38BDF8',
        magenta: '#7C5CFF',
        cyan: '#22D3EE',
        white: '#E8E9EC',
      },
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.open(containerRef.current)
    fit.fit()
    termRef.current = term

    for (const line of seedLines(kind)) term.writeln(`\x1b[90m${timestamp()}\x1b[0m ${line}`)

    const onResize = () => fit.fit()
    window.addEventListener('resize', onResize)

    // Refits when the terminal dock expands/collapses or the panel is
    // otherwise resized without the window itself changing size.
    const resizeObserver = new ResizeObserver(() => {
      if (containerRef.current && containerRef.current.clientHeight > 0) fit.fit()
    })
    resizeObserver.observe(containerRef.current)

    return () => {
      window.removeEventListener('resize', onResize)
      resizeObserver.disconnect()
      term.dispose()
      termRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, kind])

  useEffect(() => {
    if (paused) return
    const interval = setInterval(
      () => {
        termRef.current?.writeln(`\x1b[90m${timestamp()}\x1b[0m ${nextLine(sessionId, kind)}`)
      },
      1100 + Math.random() * 900,
    )
    return () => clearInterval(interval)
  }, [sessionId, kind, paused])

  return <div ref={containerRef} className="h-full w-full overflow-hidden rounded-panel border border-hairline bg-void p-2" />
}

function timestamp() {
  const d = new Date()
  return `[${d.toTimeString().slice(0, 8)}]`
}
