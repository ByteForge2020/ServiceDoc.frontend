import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import Box from '@mui/material/Box'
import { alpha } from '@mui/material/styles'

const MIN_THUMB_PX = 48
const TRACK_HEIGHT = 12

interface Geometry {
  thumbWidth: number
  thumbLeft: number
  scrollable: boolean
}

const NOT_SCROLLABLE: Geometry = { thumbWidth: 0, thumbLeft: 0, scrollable: false }

interface TimelineScrollbarProps {
  /** The scrolling grid this bar belongs to (its own horizontal scrollbar is hidden). */
  scrollRef: RefObject<HTMLDivElement | null>
  /** The days the grid holds: when they change a drag of the thumb ends, and has to be started again. */
  days: string[]
}

/**
 * The horizontal scrollbar of the timeline. It is drawn by hand because the browser's own keeps hold of the mouse for
 * as long as the button is down: when the days move at an end of the timeline it would pull the scroll straight back
 * to that end. Here the drag ends when the days move, and the thumb has to be taken again.
 */
export function TimelineScrollbar({ scrollRef, days }: TimelineScrollbarProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stopDragRef = useRef<(() => void) | null>(null)
  const [geometry, setGeometry] = useState<Geometry>(NOT_SCROLLABLE)
  const [dragging, setDragging] = useState(false)

  const measure = useCallback(() => {
    const container = scrollRef.current
    const track = trackRef.current
    if (!container || !track) {
      return
    }

    const range = container.scrollWidth - container.clientWidth
    const trackWidth = track.clientWidth

    if (range <= 0 || trackWidth <= 0) {
      setGeometry(NOT_SCROLLABLE)
      return
    }

    const thumbWidth = Math.max(MIN_THUMB_PX, (trackWidth * container.clientWidth) / container.scrollWidth)
    const thumbLeft = ((trackWidth - thumbWidth) * container.scrollLeft) / range

    setGeometry((previous) =>
      previous.scrollable && Math.abs(previous.thumbWidth - thumbWidth) < 0.5 && Math.abs(previous.thumbLeft - thumbLeft) < 0.5
        ? previous
        : { thumbWidth, thumbLeft, scrollable: true },
    )
  }, [scrollRef])

  useEffect(() => {
    const container = scrollRef.current
    if (!container) {
      return
    }

    measure()
    container.addEventListener('scroll', measure, { passive: true })
    // The grid's width changes with its days, and its visible width with the window.
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    if (container.firstElementChild) {
      observer.observe(container.firstElementChild)
    }

    return () => {
      container.removeEventListener('scroll', measure)
      observer.disconnect()
    }
  }, [scrollRef, measure])

  useEffect(() => {
    stopDragRef.current?.()
    measure()
  }, [days, measure])

  useEffect(() => () => stopDragRef.current?.(), [])

  function handleThumbPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const container = scrollRef.current
    const track = trackRef.current
    if (!container || !track || event.button !== 0) {
      return
    }

    event.preventDefault()
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Not a pointer the browser can capture: the window listeners below still follow it.
    }

    const startX = event.clientX
    const startScrollLeft = container.scrollLeft

    function handleMove(moveEvent: PointerEvent) {
      const range = container!.scrollWidth - container!.clientWidth
      const trackWidth = track!.clientWidth
      const thumbWidth = Math.max(MIN_THUMB_PX, (trackWidth * container!.clientWidth) / container!.scrollWidth)
      const free = trackWidth - thumbWidth

      if (free > 0) {
        container!.scrollLeft = startScrollLeft + ((moveEvent.clientX - startX) * range) / free
      }
    }

    function stop() {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
      stopDragRef.current = null
      setDragging(false)
    }

    stopDragRef.current?.()
    stopDragRef.current = stop
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    setDragging(true)
  }

  // A press on the track beside the thumb moves the view by most of a screen towards it.
  function handleTrackPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const container = scrollRef.current
    if (!container || event.target !== event.currentTarget || event.button !== 0) {
      return
    }

    const pressedAt = event.clientX - event.currentTarget.getBoundingClientRect().left
    const direction = pressedAt < geometry.thumbLeft ? -1 : 1
    container.scrollBy({ left: direction * container.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <Box
      ref={trackRef}
      role="scrollbar"
      aria-orientation="horizontal"
      aria-hidden={!geometry.scrollable}
      onPointerDown={handleTrackPointerDown}
      sx={(theme) => ({
        position: 'relative',
        height: TRACK_HEIGHT,
        mt: 1,
        borderRadius: `${TRACK_HEIGHT / 2}px`,
        bgcolor: alpha(theme.palette.text.primary, 0.06),
        visibility: geometry.scrollable ? 'visible' : 'hidden',
      })}
    >
      <Box
        onPointerDown={handleThumbPointerDown}
        sx={(theme) => ({
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: geometry.thumbLeft,
          width: geometry.thumbWidth,
          borderRadius: `${TRACK_HEIGHT / 2}px`,
          bgcolor: dragging ? theme.palette.text.secondary : theme.palette.text.disabled,
          cursor: dragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          '&:hover': { bgcolor: theme.palette.text.secondary },
        })}
      />
    </Box>
  )
}
