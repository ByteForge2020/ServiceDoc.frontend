import { useEffect, useState } from 'react'

/**
 * The visible width of the nearest horizontally scrolling ancestor, null until measured. A panel inside a table cell is as
 * wide as the whole table; on a laptop the table scrolls sideways, and the panel's right edge (status, menu) would sit
 * out of sight. Sized to this width and made sticky, the panel stays in view while the table scrolls under it.
 */
export function useScrollParentWidth(element: HTMLElement | null): number | null {
  const [width, setWidth] = useState<number | null>(null)

  useEffect(() => {
    if (!element) {
      return undefined
    }

    let parent = element.parentElement
    while (parent && !['auto', 'scroll'].includes(getComputedStyle(parent).overflowX)) {
      parent = parent.parentElement
    }

    if (!parent) {
      return undefined
    }

    const scrollParent = parent
    const measure = () => setWidth(scrollParent.clientWidth)
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(scrollParent)

    return () => observer.disconnect()
  }, [element])

  return width
}
