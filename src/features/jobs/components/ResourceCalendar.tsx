import { useMemo, useRef, useState, type ReactNode } from 'react'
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
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { compactDrag } from '../compactDrag'
import { MINUTES_PER_DAY, PX_PER_MINUTE, SLOT_MINUTES, SNAP_MINUTES } from '../gridConstants'
import { ENTRY_CARD_ATTRIBUTE, TIMELINE_ATTRIBUTE } from '../technicianUtils'
import { isMultiPiece, placeEntriesOnDay, type EntrySegment } from '../entrySegments'
import { useDayTimeRange } from '../useDayTimeRange'
import { useDragEdgeNavigation } from '../useDragEdgeNavigation'
import { useEntryPlans } from '../useEntryPlans'
import { nowMinutesOnDay, useShopNow } from '../useShopNow'
import { isOpenAt, type RowSchedules } from '../workingHours'
import { localDateAndMinutesToUtcIso, offsetXToMinutes, snapMinutes } from '../../../utils/timeGrid'
import type { CalendarEntry, CalendarMode, CalendarRow } from '../types'
import { CalendarEntryCardPreview, type EntryLabels } from './CalendarEntryCard'
import { EdgeIndicator } from './EdgeIndicator'
import { ResourceGrid, type CalendarAddAction, type DropPlaceholder } from './ResourceGrid'
import type { ResourceKind } from './WeekEntryCard'

interface DropTarget {
  rowId: string
  minutes: number
}

export interface ResourceCalendarProps {
  rows: CalendarRow[]
  /** What a row is (a technician or a service bay): decides the icon in front of its name. */
  resourceKind: ResourceKind
  entries: CalendarEntry[]
  /**
   * The working hours of each row (a technician's own): each row is shaded outside them, and the day shows from the
   * earliest opening to the latest closing of the rows. Without it every row follows the location's hours.
   */
  rowSchedules?: RowSchedules
  selectedDate: string
  /** Called when a dragged entry rests at a screen edge: moves the calendar one day back (-1) or forward (1). */
  onShiftDate: (direction: -1 | 1) => void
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
 * A day calendar with drag-and-drop between rows and times: the grid, a placeholder showing where a dropped entry
 * lands, and day changes when the pointer rests at a screen edge. It holds no data of its own: the technicians and
 * service bays calendars feed it rows and entries and react to add / edit / delete / move.
 */
export function ResourceCalendar({
  rows,
  resourceKind,
  entries,
  rowSchedules,
  selectedDate,
  onShiftDate,
  mode,
  maxHeight,
  emptyRowsText,
  addActions,
  entryLabels,
  onEdit,
  onDelete,
  onMove,
}: ResourceCalendarProps) {
  const { i18n } = useTranslation()
  const zone = useShopTimeZone()
  const theme = useTheme()
  const now = useShopNow()
  const [draggedEntry, setDraggedEntry] = useState<CalendarEntry | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
  // Set while dragging an entry that doesn't fit in one day: it is drawn as one cell (the duration is untouched).
  const [compact, setCompact] = useState<{ size: number; shift: number } | null>(null)
  const grabOffsetXRef = useRef(0)
  const overIdRef = useRef<string | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  // The duration counts working hours only, so an entry longer than what is left of its day goes on in the next
  // working day(s): each day draws its own part of it. Only the working hours (plus a few closed columns around) are
  // drawn, and only they take entries.
  const plans = useEntryPlans(entries, rowSchedules)
  const placed = useMemo(() => placeEntriesOnDay(entries, selectedDate, plans), [entries, selectedDate, plans])
  const { range: timeRange, openOf } = useDayTimeRange(selectedDate, placed, rows, rowSchedules)
  const { pointerXRef, edge } = useDragEdgeNavigation(draggedEntry !== null, onShiftDate, (pointerX) =>
    updateDropTarget(overIdRef.current, pointerX),
  )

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
    const minutes = snapMinutes(
      timeRange.startMinutes + offsetXToMinutes(cardLeft - timeline.getBoundingClientRect().left, PX_PER_MINUTE),
      SNAP_MINUTES,
      MINUTES_PER_DAY,
    )

    // Closed time takes no entries, except an overtime one: it is counted on the clock, so it may start there.
    return draggedEntry?.isOvertime || isOpenAt(openOf(overId), minutes) ? { rowId: overId, minutes } : null
  }

  function updateDropTarget(overId: string | null, pointerX: number) {
    const next = resolveDropTarget(overId, pointerX)
    setDropTarget((previous) =>
      previous?.rowId === next?.rowId && previous?.minutes === next?.minutes ? previous : next,
    )
  }

  function adjacentDayLabel(offsetDays: number): string {
    return DateTime.fromISO(selectedDate, { zone: 'utc' })
      .plus({ days: offsetDays })
      .setLocale(i18n.language)
      .toFormat('ccc, d LLL')
  }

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
    const scheduledTime = localDateAndMinutesToUtcIso(selectedDate, target.minutes, zone)

    const isUnchanged =
      entry.rowId === row.id &&
      DateTime.fromISO(entry.scheduledTime).toMillis() === DateTime.fromISO(scheduledTime).toMillis()
    if (isUnchanged) {
      return
    }

    onMove({ entry, rowId: row.id, rowName: row.name, scheduledTime })
  }

  function dropPlaceholderOf(entry: CalendarEntry, target: DropTarget): DropPlaceholder | null {
    const openHours = openOf(target.rowId)
    const drawnToEnd = timeRange.endMinutes - target.minutes

    if (compact) {
      return { ...target, durationMinutes: SLOT_MINUTES }
    }

    // An overtime entry runs on the clock through closing: all of it shows, as far as the grid is drawn.
    if (entry.isOvertime) {
      return { ...target, durationMinutes: Math.min(entry.scheduledDurationMinutes, Math.max(drawnToEnd, SNAP_MINUTES)) }
    }

    // Dropped where it doesn't fit before closing, it goes on the next working day: only what fits is shown.
    return openHours
      ? {
          ...target,
          durationMinutes: Math.min(entry.scheduledDurationMinutes, Math.max(openHours.endMinutes - target.minutes, SNAP_MINUTES)),
        }
      : null
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        // The screen edges change the date instead, so only the grid's vertical scroll follows the pointer.
        autoScroll={{ threshold: { x: 0, y: 0.2 } }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={finishDrag}
      >
        <ResourceGrid
          rows={rows}
          resourceKind={resourceKind}
          nowMinutes={nowMinutesOnDay(now, selectedDate)}
          placed={placed}
          timeRange={timeRange}
          openHoursOf={openOf}
          dropPlaceholder={draggedEntry && dropTarget ? dropPlaceholderOf(draggedEntry, dropTarget) : null}
          isEntryEditable={isEntryEditable}
          canAdd={mode.kind !== 'editEntry'}
          focusEntryId={mode.kind === 'editEntry' ? mode.entryId : undefined}
          maxHeight={maxHeight}
          emptyRowsText={emptyRowsText}
          addActions={addActions}
          entryLabels={entryLabels}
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

      {draggedEntry &&
        createPortal(
          <>
            <EdgeIndicator side="left" active={edge === -1} label={adjacentDayLabel(-1)} />
            <EdgeIndicator side="right" active={edge === 1} label={adjacentDayLabel(1)} />
          </>,
          document.body,
        )}
    </>
  )
}
