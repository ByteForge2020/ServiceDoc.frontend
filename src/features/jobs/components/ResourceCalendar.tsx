import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useTheme } from '@mui/material/styles'
import { DateTime } from 'luxon'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { compactDrag } from '../compactDrag'
import { buildDayLayout, pointAtOffset, visibleDayRange } from '../dayLayout'
import { PX_PER_MINUTE, SLOT_MINUTES, SNAP_MINUTES } from '../gridConstants'
import { ENTRY_CARD_ATTRIBUTE, TIMELINE_ATTRIBUTE } from '../technicianUtils'
import { isMultiPiece, placeEntriesInDays, type EntrySegment } from '../entrySegments'
import { useEntryPlans } from '../useEntryPlans'
import { useRowOpenHours } from '../useRowOpenHours'
import { useNowPlacementReady, useShopNow } from '../useShopNow'
import { isOpenAt, unionOpenSpan, type RowSchedules, type TimeRange } from '../workingHours'
import { localDateAndMinutesToUtcIso } from '../../../utils/timeGrid'
import type { CalendarEntry, CalendarMode, CalendarRow } from '../types'
import { CalendarEntryCardPreview, type EntryLabels } from './CalendarEntryCard'
import {
  ResourceGrid,
  type CalendarAddAction,
  type DropPlaceholder,
  type ScrollTarget,
} from './ResourceGrid'
import type { ResourceKind } from './WeekEntryCard'

interface DropTarget {
  rowId: string
  dateIso: string
  minutes: number
}

export interface ResourceCalendarProps {
  rows: CalendarRow[]
  /** What a row is (a technician or a service bay): decides the icon in front of its name. */
  resourceKind: ResourceKind
  entries: CalendarEntry[]
  /** The working hours of each row (a technician's own): each row is shaded outside them. Without it every row follows the location's hours. */
  rowSchedules?: RowSchedules
  selectedDate: string
  /** The days the timeline runs through: the selected one with a day on each side (see `useTimelineWindow`). */
  days: string[]
  /** The timeline was scrolled to an end and the days moved by one: the day that came to the middle becomes the selected one. */
  onSelectedDateChange?: (dateIso: string) => void
  /** Whether something can be added in the rows' closed time too (as overtime). */
  allowAddInClosedTime?: boolean
  mode: CalendarMode
  /** Height the grid may grow to before it scrolls; defaults to a full page. */
  maxHeight?: string
  emptyRowsText: ReactNode
  /** The buttons offered when an empty slot is clicked, one per kind of thing that can be added. */
  addActions: CalendarAddAction[]
  entryLabels: EntryLabels
  onEdit: (entry: CalendarEntry) => void
  onDelete: (entry: CalendarEntry) => void
  /** An entry was dropped on another time and/or row. */
  onMove: (params: { entry: CalendarEntry; rowId: string; rowName: string; scheduledTime: string }) => void
}

/**
 * The day calendar: one timeline through several days at once, with drag-and-drop between rows and times, and a
 * placeholder showing where a dropped entry lands. It holds the selected day with one on each side, each drawn only as
 * far as it needs (its working hours, and the entries outside them, with four hours of grey around), and scrolling to an end
 * of them moves the days by one. It holds no data of its own: the technicians and service bays calendars feed it rows and
 * entries and react to add / edit / delete / move.
 */
export function ResourceCalendar({
  rows,
  resourceKind,
  entries,
  rowSchedules,
  selectedDate,
  days,
  onSelectedDateChange,
  allowAddInClosedTime = false,
  mode,
  maxHeight,
  emptyRowsText,
  addActions,
  entryLabels,
  onEdit,
  onDelete,
  onMove,
}: ResourceCalendarProps) {
  const zone = useShopTimeZone()
  const theme = useTheme()
  const now = useShopNow()
  const nowPlacementReady = useNowPlacementReady()
  const [draggedEntry, setDraggedEntry] = useState<CalendarEntry | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
  // Set while dragging an entry that doesn't fit in one day: it is drawn as one cell (the duration is untouched).
  const [compact, setCompact] = useState<{ size: number; shift: number } | null>(null)
  const [scrollTarget, setScrollTarget] = useState<ScrollTarget | null>(null)
  const grabOffsetXRef = useRef(0)
  const overIdRef = useRef<string | null>(null)
  const pointerXRef = useRef(0)
  const scrollTokenRef = useRef(0)
  // The date the view was last scrolled to, and the one it reported itself (that change must not scroll it again).
  const scrolledForDateRef = useRef<string | null>(null)
  const reportedDateRef = useRef<string | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const todayIso = now.toISODate()!
  const nowMinutes = now.hour * 60 + now.minute
  // The duration counts working hours only, so an entry longer than what is left of its day goes on in the next
  // working day(s); each day draws its own part of it, and the timeline runs through the nights between.
  const plans = useEntryPlans(entries, rowSchedules)
  const placed = useMemo(() => placeEntriesInDays(entries, days, plans), [entries, days, plans])
  const { ready, openOn, usualSpan } = useRowOpenHours(rows, rowSchedules)

  // The stretch drawn of each day: the hours the rows of the day work (the usual ones when nobody does), widened to the
  // entries of these rows that lie outside them.
  const layout = useMemo(() => {
    const rowIds = new Set(rows.map((row) => row.id))
    const outermost = new Map<string, TimeRange>()

    for (const { entry, segment, dateIso } of placed) {
      if (!rowIds.has(entry.rowId)) {
        continue
      }

      const current = outermost.get(dateIso)
      outermost.set(dateIso, {
        startMinutes: Math.min(current?.startMinutes ?? segment.startMinutes, segment.startMinutes),
        endMinutes: Math.max(current?.endMinutes ?? segment.endMinutes, segment.endMinutes),
      })
    }

    const ranges = new Map(
      days.map((dateIso) => {
        const base = ready ? (unionOpenSpan(rows.map((row) => openOn(row.id, dateIso))) ?? usualSpan) : usualSpan
        return [dateIso, visibleDayRange(base, outermost.get(dateIso) ?? null)] as const
      }),
    )

    return buildDayLayout(days, ranges)
  }, [days, rows, placed, ready, openOn, usualSpan])

  // Opening, or moving to another date: the timeline goes to the start of its working day (to the current time on today).
  useEffect(() => {
    // Until the time zone and the working hours are known the place would be aimed wrongly.
    if (!nowPlacementReady) {
      return
    }

    if (reportedDateRef.current === selectedDate) {
      // The date changed because the timeline was scrolled to it: it is already there.
      reportedDateRef.current = null
      scrolledForDateRef.current = selectedDate
      return
    }

    if (scrolledForDateRef.current === selectedDate) {
      return
    }

    const isFirst = scrolledForDateRef.current === null
    const day = layout.find((item) => item.dateIso === selectedDate)
    // Today opens on the current time when that is among the hours drawn, otherwise (it is night) on the start of the day.
    const showsNow = selectedDate === todayIso && !!day && nowMinutes >= day.startMinutes && nowMinutes <= day.endMinutes
    scrolledForDateRef.current = selectedDate
    scrollTokenRef.current += 1
    setScrollTarget({
      dateIso: selectedDate,
      minutes: showsNow ? nowMinutes : (day?.startMinutes ?? 0),
      align: showsNow ? 'now' : 'start',
      smooth: !isFirst,
      token: scrollTokenRef.current,
    })
  }, [selectedDate, nowPlacementReady, todayIso, nowMinutes, layout])

  function handleReachEdge(direction: -1 | 1) {
    if (!onSelectedDateChange) {
      return
    }

    const dateIso = DateTime.fromISO(selectedDate, { zone: 'utc' }).plus({ days: direction }).toISODate()!
    reportedDateRef.current = dateIso
    onSelectedDateChange(dateIso)
  }

  function isEntryEditable(entry: CalendarEntry): boolean {
    switch (mode.kind) {
      case 'free':
        return true
      case 'addToOrder':
      case 'addToAppointment':
        return false
      case 'editEntry':
        return entry.id === mode.entryId
    }
  }

  // The card's left edge follows the pointer (minus where it was grabbed), so that edge decides the start time.
  // The row is measured from the DOM now rather than from dnd-kit's cached rects, so scrolling can't skew it.
  function resolveDropTarget(overId: string | null, pointerX: number): DropTarget | null {
    const timeline = overId && document.querySelector(`[${TIMELINE_ATTRIBUTE}="${CSS.escape(overId)}"]`)
    if (!overId || !timeline) {
      return null
    }

    const cardLeft = pointerX - grabOffsetXRef.current
    const { dateIso, minutes } = pointAtOffset(layout, cardLeft - timeline.getBoundingClientRect().left)

    // Closed time takes no entries, except an overtime one: it is counted on the clock, so it may start there.
    return draggedEntry?.isOvertime || isOpenAt(openOn(overId, dateIso), minutes) ? { rowId: overId, dateIso, minutes } : null
  }

  function updateDropTarget(overId: string | null, pointerX: number) {
    const next = resolveDropTarget(overId, pointerX)
    setDropTarget((previous) =>
      previous?.rowId === next?.rowId && previous?.dateIso === next?.dateIso && previous?.minutes === next?.minutes
        ? previous
        : next,
    )
  }

  // While an entry is dragged the drop target follows the pointer, and also the grid when it scrolls under a resting
  // pointer (it does so by itself at its edges).
  const updateDropTargetRef = useRef(updateDropTarget)
  useEffect(() => {
    updateDropTargetRef.current = updateDropTarget
  })
  useEffect(() => {
    if (!draggedEntry) {
      return
    }

    function handlePointerMove(event: PointerEvent) {
      pointerXRef.current = event.clientX
    }

    let frame = 0
    function tick() {
      updateDropTargetRef.current(overIdRef.current, pointerXRef.current)
      frame = window.requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', handlePointerMove)
    frame = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.cancelAnimationFrame(frame)
    }
  }, [draggedEntry])

  function finishDrag() {
    overIdRef.current = null
    setDraggedEntry(null)
    setDropTarget(null)
    setCompact(null)
  }

  function handleDragStart({ active, activatorEvent }: DragStartEvent) {
    const entry = active.data.current?.entry as CalendarEntry | undefined
    if (!entry) {
      return
    }
    const startPointerX = activatorEvent instanceof PointerEvent ? activatorEvent.clientX : 0
    const card = activatorEvent.target instanceof Element ? activatorEvent.target.closest(`[${ENTRY_CARD_ATTRIBUTE}]`) : null
    const cardLeft = card?.getBoundingClientRect().left ?? active.rect.current.initial?.left ?? startPointerX
    pointerXRef.current = startPointerX

    const grabOffset = startPointerX - cardLeft
    const segment = active.data.current?.segment as EntrySegment | undefined

    if (segment && isMultiPiece(segment)) {
      const cardWidth = card?.getBoundingClientRect().width ?? active.rect.current.initial?.width ?? 0
      const shrunk = compactDrag(grabOffset, cardWidth, SLOT_MINUTES * PX_PER_MINUTE)
      // The shrunk copy is what the pointer holds, so its left edge is what decides the start time.
      grabOffsetXRef.current = shrunk.offset
      setCompact({ size: shrunk.size, shift: shrunk.shift })
    } else {
      grabOffsetXRef.current = grabOffset
      setCompact(null)
    }

    setDraggedEntry(entry)
  }

  function handleDragOver({ over }: DragOverEvent) {
    overIdRef.current = over ? String(over.id) : null
    updateDropTarget(overIdRef.current, pointerXRef.current)
  }

  function handleDragEnd({ over }: DragEndEvent) {
    const entry = draggedEntry
    const target = resolveDropTarget(over ? String(over.id) : null, pointerXRef.current)
    finishDrag()

    const row = rows.find((item) => item.id === target?.rowId)
    if (!entry || !target || !row) {
      return
    }

    // Where it is dropped is where it starts; the duration stays as it is (an entry drawn in several pieces moves whole).
    const scheduledTime = localDateAndMinutesToUtcIso(target.dateIso, target.minutes, zone)

    const isUnchanged =
      entry.rowId === row.id &&
      DateTime.fromISO(entry.scheduledTime).toMillis() === DateTime.fromISO(scheduledTime).toMillis()
    if (isUnchanged) {
      return
    }

    onMove({ entry, rowId: row.id, rowName: row.name, scheduledTime })
  }

  /** What the placeholder of the drop shows: the stretch the entry will take from the dropped start. */
  function dropPlaceholderOf(entry: CalendarEntry, target: DropTarget): DropPlaceholder | null {
    if (compact) {
      return { ...target, durationMinutes: SLOT_MINUTES }
    }

    // An overtime entry runs on the clock, through closing: it shows as far as the stretch drawn of the day goes.
    if (entry.isOvertime) {
      const day = layout.find((item) => item.dateIso === target.dateIso)
      const remaining = day ? day.endMinutes - target.minutes : entry.scheduledDurationMinutes
      return { ...target, durationMinutes: Math.min(entry.scheduledDurationMinutes, Math.max(remaining, SNAP_MINUTES)) }
    }

    // Dropped where it doesn't fit before closing, it goes on the next working day: only what fits is shown.
    const open = openOn(target.rowId, target.dateIso)
    return open
      ? {
          ...target,
          durationMinutes: Math.min(entry.scheduledDurationMinutes, Math.max(open.endMinutes - target.minutes, SNAP_MINUTES)),
        }
      : null
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      // The grid scrolls along by itself when an entry is held near its left or right edge.
      autoScroll={{ threshold: { x: 0.1, y: 0.2 }, acceleration: 14 }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={finishDrag}
    >
      <ResourceGrid
        rows={rows}
        resourceKind={resourceKind}
        layout={layout}
        todayIso={todayIso}
        nowMinutes={nowMinutes}
        placed={placed}
        openHoursOf={openOn}
        dropPlaceholder={draggedEntry && dropTarget ? dropPlaceholderOf(draggedEntry, dropTarget) : null}
        isEntryEditable={isEntryEditable}
        canAdd={mode.kind !== 'editEntry'}
        allowAddInClosedTime={allowAddInClosedTime}
        focusEntryId={mode.kind === 'editEntry' ? mode.entryId : undefined}
        maxHeight={maxHeight}
        emptyRowsText={emptyRowsText}
        addActions={addActions}
        entryLabels={entryLabels}
        scrollTarget={scrollTarget}
        onReachEdge={handleReachEdge}
        onEdit={onEdit}
        onDelete={onDelete}
      />

      {/* Portaled and raised so it also shows above a dialog when the calendar is opened in one. */}
      {createPortal(
        <DragOverlay
          dropAnimation={null}
          zIndex={theme.zIndex.modal + 100}
          // Shrunk to one cell, kept under the pointer by moving its left edge along with the narrower width.
          style={compact ? { width: compact.size, marginLeft: compact.shift } : undefined}
        >
          {draggedEntry && (
            <CalendarEntryCardPreview entry={draggedEntry} rangeLabel={plans.get(draggedEntry.id)?.rangeLabel ?? ''} />
          )}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  )
}
