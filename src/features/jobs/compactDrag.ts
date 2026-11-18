/**
 * How a dragged entry that doesn't fit in one day is drawn: shrunk, along the direction the calendar measures time in,
 * to one cell. Only the picture shrinks; the entry's duration is untouched, so dropping it moves its start and nothing else.
 */
export interface CompactDrag {
  /** The shrunk length of the drag preview (and of the drop placeholder), in px. */
  size: number
  /** Where the pointer holds the shrunk preview from its leading edge, in px. */
  offset: number
  /** How far the shrunk preview's leading edge lies from the original card's, in px: the overlay is moved by this much. */
  shift: number
}

/**
 * `grabOffset` is where the pointer took the original card, measured from its leading edge (left in the day view, top in
 * the week view); `originalSize` the card's length that way; `cellSize` the length of one grid cell. The shrunk preview
 * keeps the grab point when it still lies on it and is otherwise held by its middle, so it always stays under the pointer.
 */
export function compactDrag(grabOffset: number, originalSize: number, cellSize: number): CompactDrag {
  const size = Math.min(originalSize, cellSize)
  const offset = grabOffset <= size ? Math.max(grabOffset, 0) : size / 2

  return { size, offset, shift: grabOffset - offset }
}
