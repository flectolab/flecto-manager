import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

// Below this distance, in pixels, a press is still a click.
const DRAG_THRESHOLD = 5

/**
 * Hook to scroll an element horizontally by dragging it with the mouse.
 *
 * A drag may start anywhere, buttons included: the click that ends a drag is
 * swallowed, while a press that barely moved is left alone. Touch and pen are
 * ignored, since they already scroll natively.
 * @param ref - The scrollable element
 * @returns Whether the content overflows, and whether it is being dragged
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  const [overflowing, setOverflowing] = useState(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    // The content is observed too: it can grow while the container does not.
    const observer = new ResizeObserver(() => {
      setOverflowing(element.scrollWidth > element.clientWidth)
    })
    observer.observe(element)
    for (const child of element.children) observer.observe(child)

    return () => observer.disconnect()
  }, [ref])

  useEffect(() => {
    const element = ref.current
    if (!element) return

    let start: { x: number; scrollLeft: number } | null = null
    let moved = false

    const handlePointerDown = (event: PointerEvent) => {
      moved = false
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      if (element.scrollWidth <= element.clientWidth) return
      start = { x: event.clientX, scrollLeft: element.scrollLeft }
    }

    const handleEnd = () => {
      if (!start) return
      start = null
      setDragging(false)
      // The click follows pointerup, so the flag must outlive this handler.
      setTimeout(() => {
        moved = false
      })
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!start) return
      // The button was released outside the window.
      if (event.buttons === 0) {
        handleEnd()
        return
      }
      const distance = event.clientX - start.x
      if (!moved && Math.abs(distance) < DRAG_THRESHOLD) return
      if (!moved) {
        moved = true
        setDragging(true)
      }
      element.scrollLeft = start.scrollLeft - distance
    }

    const handleClick = (event: MouseEvent) => {
      if (!moved) return
      event.preventDefault()
      event.stopPropagation()
    }

    element.addEventListener('pointerdown', handlePointerDown)
    element.addEventListener('click', handleClick, true)
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handleEnd)
    window.addEventListener('pointercancel', handleEnd)

    return () => {
      element.removeEventListener('pointerdown', handlePointerDown)
      element.removeEventListener('click', handleClick, true)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handleEnd)
      window.removeEventListener('pointercancel', handleEnd)
    }
  }, [ref])

  return { overflowing, dragging }
}
