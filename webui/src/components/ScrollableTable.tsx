import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useDragScroll } from '../hooks/useDragScroll'

interface ScrollableTableProps {
  children: ReactNode
}

/**
 * Full width table that scrolls horizontally, by dragging it too, when it does
 * not fit. Give the cells of the last column the `sticky-actions` class to keep
 * them in view.
 */
export function ScrollableTable({ children }: ScrollableTableProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { overflowing, dragging } = useDragScroll(containerRef)

  const cursorClass = dragging ? 'cursor-grabbing **:cursor-grabbing' : 'cursor-grab'

  return (
    <div
      ref={containerRef}
      data-overflowing={overflowing}
      className={`overflow-x-auto ${overflowing ? `select-none ${cursorClass}` : ''}`}
    >
      <table className="w-full">{children}</table>
    </div>
  )
}
