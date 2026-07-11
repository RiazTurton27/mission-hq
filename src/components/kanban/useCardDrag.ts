import { useEffect, useRef, useState } from 'react'
import type { KanbanColumnId } from '../../types'

const MOVE_THRESHOLD = 6

export type DragState = {
  cardId: string
  fromColumn: KanbanColumnId
  originX: number
  originY: number
  x: number
  y: number
  offsetX: number
  offsetY: number
  width: number
  height: number
  dragging: boolean
  hoveredColumn: KanbanColumnId | null
}

// Custom pointer-event drag controller for the Kanban board (no native HTML5
// DnD, per the build spec — this is what gives us the custom ghost and
// column-highlight control that native DnD doesn't).
export function useCardDrag(onDrop: (cardId: string, from: KanbanColumnId, to: KanbanColumnId) => void, onClick: (cardId: string) => void) {
  const [state, setState] = useState<DragState | null>(null)
  const stateRef = useRef<DragState | null>(null)

  function startDrag(e: React.PointerEvent, cardId: string, fromColumn: KanbanColumnId) {
    if (e.button !== 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const next: DragState = {
      cardId,
      fromColumn,
      originX: e.clientX,
      originY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      dragging: false,
      hoveredColumn: fromColumn,
    }
    stateRef.current = next
    setState(next)
  }

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const s = stateRef.current
      if (!s) return
      const dx = e.clientX - s.originX
      const dy = e.clientY - s.originY
      const dragging = s.dragging || Math.hypot(dx, dy) > MOVE_THRESHOLD
      let hoveredColumn: KanbanColumnId | null = s.hoveredColumn
      if (dragging) {
        const el = document.elementFromPoint(e.clientX, e.clientY)
        const columnEl = el?.closest<HTMLElement>('[data-kanban-column]')
        hoveredColumn = (columnEl?.dataset.kanbanColumn as KanbanColumnId | undefined) ?? null
      }
      const next: DragState = { ...s, x: e.clientX, y: e.clientY, dragging, hoveredColumn }
      stateRef.current = next
      setState(next)
    }

    function onUp() {
      const s = stateRef.current
      if (!s) return
      stateRef.current = null
      setState(null)
      if (!s.dragging) {
        onClick(s.cardId)
        return
      }
      if (!s.hoveredColumn || s.hoveredColumn === s.fromColumn) {
        onClick(s.cardId)
        return
      }
      onDrop(s.cardId, s.fromColumn, s.hoveredColumn)
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && stateRef.current) {
        stateRef.current = null
        setState(null)
      }
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('keydown', onKey)
    }
  }, [onDrop, onClick])

  return { dragState: state, startDrag }
}
