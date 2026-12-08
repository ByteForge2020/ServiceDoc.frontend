import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react'
import { useDndContext, useDroppable } from '@dnd-kit/core'
import CarRepairIcon from '@mui/icons-material/CarRepair'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import {
  DAY_LABEL_HEIGHT,
  NAME_COLUMN_WIDTH,
  PX_PER_MINUTE,
  ROW_HEIGHT,
  SLOT_MINUTES,
  TICK_ROW_HEIGHT,
  TIMELINE_HEADER_HEIGHT,
} from '../gridConstants'
import { layoutWidth, pointAtOffset, xOf as layoutXOf, type DayLayout } from '../dayLayout'
import { closedTimeColor } from '../entryAppearance'
import type { PlacedEntryOnDay } from '../entrySegments'
import type { CalendarEntry, CalendarRow } from '../types'
import { ENTRY_ID_ATTRIBUTE, TIMELINE_ATTRIBUTE } from '../technicianUtils'
import { closedSpansOf, isOpenAt, type TimeRange } from '../workingHours'
import { minutesToLabel } from '../../../utils/timeGrid'
import { tableBorder } from '../../../theme'
import { AddActionsPopover } from './AddActionsPopover'
import { CalendarEntryCard, type EntryLabels } from './CalendarEntryCard'
import { TimelineScrollbar } from './TimelineScrollbar'
import type { ResourceKind } from './WeekEntryCard'

// Where in the visible width (from the left) the current time is kept when the timeline has to scroll to show it.
const NOW_VIEW_SHARE = 0.7
// How far from the left edge of the visible timeline a moment is put when the timeline scrolls to its start.
const START_PADDING_PX = 24
// How long a scroll the grid made itself (to a date, a slide) is not taken for the user's: it reports no day meanwhile.
const SLIDE_MS = 1200
const JUMP_MS = 150
// The scroll counts as at an end of the timeline within this many px of it; after the days move, the next end is
// not acted on for this long, so holding the scroll at an end steps day by day instead of racing through them.
const EDGE_TOLERANCE_PX = 2
const SHIFT_COOLDOWN_MS = 300

/** The times a label stands at in a stretch of a day: every half hour. */
function tickMinutes(range: TimeRange): number[] {
  return Array.from({ length: Math.ceil((range.endMinutes - range.startMinutes) / SLOT_MINUTES) }, (_, index) => range.startMinutes + index * SLOT_MINUTES)
}

interface HoverState {
  rowId: string
  dateIso: string
  minutes: number
}

interface PopoverState {
  rowId: string
  dateIso: string
  minutes: number
  inClosedTime: boolean
  top: number
  left: number
}

export interface DropPlaceholder {
  rowId: string
  dateIso: string
  minutes: number
  durationMinutes: number
}

/** Where an empty slot was clicked. */
export interface AddParams {
  /** The row of the click; null in the week view, where the row is chosen in the form. */
  rowId: string | null
  minutes: number
  /** The day of the click. */
  dateIso?: string
  /** The click was on time the row is closed (the day view lets overtime be added there). */
  inClosedTime?: boolean
}

/** One thing that can be added at a clicked empty slot (e.g. a job for a work order, or for an appointment). */
export interface CalendarAddAction {
  key: string
  label: string
  onSelect: (params: AddParams) => void
}

/** Where the timeline is to be scrolled to. */
export interface ScrollTarget {
  dateIso: string
  /** Minutes since midnight of that day (a day is drawn from its first hour on, so earlier ones mean its start). */
  minutes: number
  /** `now` keeps the moment well into the view (the current time); `start` puts it at the left edge. */
  align: 'start' | 'now'
  /** Slides there; otherwise it jumps. */
  smooth: boolean
  /** A new value scrolls again, even to the same place. */
  token: number
}

interface ResourceGridProps {
  rows: CalendarRow[]
  /** What a row is: decides the icon in front of its name. */
  resourceKind: ResourceKind
  /** The days drawn side by side, consecutive, each with the stretch of it that is drawn and where it lies. */
  layout: DayLayout[]
  todayIso: string
  /** The current time of day (a "now" line is drawn on today when it falls in the stretch drawn of it). */
  nowMinutes: number
  /** What is drawn: each entry's pieces, with the day each is on. */
  placed: PlacedEntryOnDay[]
  /**
   * The working hours of a row on a day (null: a day off). Time outside them is shaded in that row; only an overtime
   * entry can start there.
   */
  openHoursOf: (rowId: string, dateIso: string) => TimeRange | null
  /** Where the dragged entry will land if dropped now; rendered underneath the drag overlay. */
  dropPlaceholder: DropPlaceholder | null
  /** Entries for which this returns false are shown dimmed, with no menu and no dragging. */
  isEntryEditable: (entry: CalendarEntry) => boolean
  /** Whether clicking an empty slot offers to add something there. */
  canAdd: boolean
  /** Whether it can be added in the closed time too (a job can: it is overtime then). */
  allowAddInClosedTime: boolean
  /** An entry to scroll into the middle of the view (and pulse) when the grid first appears. */
  focusEntryId?: string
  /** Height the grid may grow to before it scrolls; sized for the full page by default. */
  maxHeight?: string
  /** Shown instead of rows when there are none. */
  emptyRowsText: ReactNode
  /** The buttons offered when an empty slot is clicked, one per kind of thing that can be added. */
  addActions: CalendarAddAction[]
  entryLabels: EntryLabels
  scrollTarget: ScrollTarget | null
  /** The user scrolled to the first (-1) or the last (1) end of the timeline: the day on that side is to come to the middle. */
  onReachEdge: (direction: -1 | 1) => void
  onEdit: (entry: CalendarEntry) => void
  onDelete: (entry: CalendarEntry) => void
}

interface TimelineDropRowProps {
  rowId: string
  width: number
  clickable: boolean
  children: ReactNode
  onMouseMove: (event: ReactMouseEvent<HTMLDivElement>) => void
  onMouseLeave: () => void
  onClick: (event: ReactMouseEvent<HTMLDivElement>) => void
}

function TimelineDropRow({ rowId, width, clickable, children, onMouseMove, onMouseLeave, onClick }: TimelineDropRowProps) {
  const { setNodeRef } = useDroppable({ id: rowId })

  return (
    <Box
      ref={setNodeRef}
      {...{ [TIMELINE_ATTRIBUTE]: rowId }}
      sx={{
        width,
        height: ROW_HEIGHT,
        position: 'relative',
        borderBottom: '1px solid',
        borderColor: 'divider',
        backgroundImage: (theme) =>
          `repeating-linear-gradient(to right, transparent 0, transparent ${SLOT_MINUTES * PX_PER_MINUTE - 1}px, ${theme.palette.divider} ${SLOT_MINUTES * PX_PER_MINUTE - 1}px, ${theme.palette.divider} ${SLOT_MINUTES * PX_PER_MINUTE}px)`,
        cursor: clickable ? 'pointer' : 'default',
      }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      {children}
    </Box>
  )
}

/** The line that marks where a day begins, drawn inside the day's own box so nothing shifts. */
function dayStartLine(dayIndex: number) {
  return dayIndex === 0
    ? undefined
    : (theme: { palette: { text: { primary: string } } }) => `inset 1px 0 0 ${alpha(theme.palette.text.primary, 0.25)}`
}

interface TimelineHeaderProps {
  layout: DayLayout[]
  todayIso: string
  nowLeft: number | null
}

/** The top of the timeline: the name of each day (it stays in view while the day is scrolled through) and the hours under it. */
const TimelineHeader = memo(function TimelineHeader({ layout, todayIso, nowLeft }: TimelineHeaderProps) {
  const { t, i18n } = useTranslation()

  return (
    <Box sx={{ width: layoutWidth(layout), height: TIMELINE_HEADER_HEIGHT, position: 'relative', bgcolor: 'background.default', borderBottom: tableBorder }}>
      {layout.map((day, dayIndex) => {
        const { dateIso } = day
        const isToday = dateIso === todayIso
        const label = DateTime.fromISO(dateIso).setLocale(i18n.language).toFormat('cccc, d MMMM')

        return (
          <Box
            key={dateIso}
            sx={{ position: 'absolute', top: 0, bottom: 0, left: day.left, width: day.width, boxShadow: dayStartLine(dayIndex) }}
          >
            {/* Sticks to the left edge of the visible timeline until the day has scrolled away. */}
            <Box
              sx={{
                position: 'sticky',
                left: NAME_COLUMN_WIDTH,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                height: DAY_LABEL_HEIGHT,
                px: 1.5,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, color: isToday ? 'primary.dark' : 'text.primary' }}>
                {label.charAt(0).toUpperCase() + label.slice(1)}
              </Typography>
              {isToday && (
                <Typography variant="caption" sx={{ color: 'primary.dark' }}>
                  {t('jobs.view.today')}
                </Typography>
              )}
            </Box>
            {tickMinutes(day).map((minutes) => (
              <Typography
                key={minutes}
                variant="caption"
                sx={{
                  position: 'absolute',
                  left: (minutes - day.startMinutes) * PX_PER_MINUTE + 4,
                  top: DAY_LABEL_HEIGHT + TICK_ROW_HEIGHT / 2,
                  transform: 'translateY(-50%)',
                  // Whole hours stand out from the half hours between them.
                  color: minutes % 60 === 0 ? 'text.primary' : 'text.secondary',
                  fontWeight: minutes % 60 === 0 ? 600 : 400,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {minutesToLabel(minutes)}
              </Typography>
            ))}
          </Box>
        )
      })}
      {nowLeft !== null && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: nowLeft,
            bottom: '-5px',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            bgcolor: 'now.main',
            transform: 'translateX(-5px)',
            zIndex: 1,
          }}
        />
      )}
    </Box>
  )
})

/**
 * The calendar's grid: one row per resource, and the time running left to right through the days side by side. Each day
 * is drawn only as far as it needs (see `visibleDayRange`), so the nights between are not scrolled through. It holds the
 * selected day and one on each side; scrolling to an end of them is reported, and the days move by one. `scrollTarget`
 * moves the view to a date.
 */
export function ResourceGrid({
  rows,
  resourceKind,
  layout,
  todayIso,
  nowMinutes,
  placed,
  openHoursOf,
  dropPlaceholder,
  isEntryEditable,
  canAdd,
  allowAddInClosedTime,
  focusEntryId,
  // The screen's own page: what is above the grid (app bar with the date bar, tabs, filter) leaves the rest of the window.
  maxHeight = 'calc(100vh - 264px)',
  emptyRowsText,
  addActions,
  entryLabels,
  scrollTarget,
  onReachEdge,
  onEdit,
  onDelete,
}: ResourceGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const scrollingByCodeRef = useRef(false)
  const releaseTimerRef = useRef<number | undefined>(undefined)
  const lastEdgeShiftAtRef = useRef(0)
  const previousLayoutRef = useRef<DayLayout[] | null>(null)
  const lastScrollLeftRef = useRef(0)
  const RowIcon = resourceKind === 'serviceBay' ? CarRepairIcon : PersonOutlinedIcon
  const totalWidth = layoutWidth(layout)
  const days = useMemo(() => layout.map((day) => day.dateIso), [layout])
  const [hover, setHover] = useState<HoverState | null>(null)
  const [popover, setPopover] = useState<PopoverState | null>(null)
  const isDragging = useDndContext().active !== null

  // What the scroll handler and effects read, kept current without making them run again.
  const latest = useRef({ layout, focusEntryId, onReachEdge })
  useEffect(() => {
    latest.current = { layout, focusEntryId, onReachEdge }
  })

  // The current time is drawn only where it falls in the stretch of today that is shown: the night outside it is not.
  const today = layout.find((day) => day.dateIso === todayIso)
  const nowLeft =
    today && nowMinutes >= today.startMinutes && nowMinutes <= today.endMinutes
      ? layoutXOf(layout, todayIso, nowMinutes)
      : null

  // The pieces of the entries by row and day, so each row draws only its own.
  const piecesByRowAndDay = useMemo(() => {
    const map = new Map<string, PlacedEntryOnDay[]>()
    for (const piece of placed) {
      const key = `${piece.entry.rowId}|${piece.dateIso}`
      map.set(key, [...(map.get(key) ?? []), piece])
    }
    return map
  }, [placed])

  // Only at an end of the timeline do the days move: the day on that side becomes the selected one, and the scroll (kept
  // in place by the effect below) is left in the middle of the days again. Nothing moves while the scroll is in between.
  function handleScroll() {
    const container = scrollRef.current
    if (container) {
      lastScrollLeftRef.current = container.scrollLeft
    }

    if (!container || scrollingByCodeRef.current || performance.now() - lastEdgeShiftAtRef.current < SHIFT_COOLDOWN_MS) {
      return
    }

    const atStart = container.scrollLeft <= EDGE_TOLERANCE_PX
    const atEnd = container.scrollWidth - container.clientWidth - container.scrollLeft <= EDGE_TOLERANCE_PX

    if (atStart || atEnd) {
      lastEdgeShiftAtRef.current = performance.now()
      latest.current.onReachEdge(atStart ? -1 : 1)
    }
  }

  // What is on screen must not move when the days around the selected one move, or when a day changes its width (an entry
  // outside the working hours came in, or left): the scroll shifts by as much as the day that was in the middle of the view
  // has, so that day stays where it was.
  useLayoutEffect(() => {
    const container = scrollRef.current
    const previous = previousLayoutRef.current
    previousLayoutRef.current = layout

    if (!container || !previous) {
      return
    }

    const middle = lastScrollLeftRef.current + (container.clientWidth - NAME_COLUMN_WIDTH) / 2
    const before = previous.find((day) => middle >= day.left && middle < day.left + day.width)
    const after = before ? layout.find((day) => day.dateIso === before.dateIso) : undefined

    // A date far away has no day in common with the ones before: the scroll to it follows.
    if (before && after && after.left !== before.left) {
      container.scrollLeft += after.left - before.left
      lastScrollLeftRef.current = container.scrollLeft
    }
  }, [layout])

  // Moves the view to a date when asked (the date was changed, "Today" was pressed, an arrow of an entry was followed).
  useEffect(() => {
    const container = scrollRef.current
    const { layout: shown, focusEntryId: focused } = latest.current

    // An entry being focused has the say on where the timeline stands.
    if (!container || !scrollTarget || focused) {
      return
    }

    const day = shown.find((item) => item.dateIso === scrollTarget.dateIso)
    if (!day) {
      return
    }

    const x = day.left + Math.max(scrollTarget.minutes - day.startMinutes, 0) * PX_PER_MINUTE
    const left =
      scrollTarget.align === 'now' ? NAME_COLUMN_WIDTH + x - container.clientWidth * NOW_VIEW_SHARE : x - START_PADDING_PX

    // Sliding is for a short way (a day or two); a far date is jumped to.
    const target = Math.max(left, 0)
    const slides = scrollTarget.smooth && Math.abs(target - container.scrollLeft) < 3 * (day.width || 1)

    // This scroll is the grid's own: the days it passes through are not the user's choice, so none is reported.
    scrollingByCodeRef.current = true
    window.clearTimeout(releaseTimerRef.current)
    releaseTimerRef.current = window.setTimeout(() => {
      scrollingByCodeRef.current = false
    }, slides ? SLIDE_MS : JUMP_MS)
    container.scrollTo({ left: target, behavior: slides ? 'smooth' : 'auto' })
  }, [scrollTarget])

  useEffect(() => {
    const container = scrollRef.current
    if (!container) {
      return
    }

    const card = focusEntryId
      ? container.querySelector<HTMLElement>(`[${ENTRY_ID_ATTRIBUTE}="${CSS.escape(focusEntryId)}"]`)
      : null

    // Nothing to point at: the timeline stays where it is.
    if (!card) {
      return
    }

    // Centre the card in the part of the grid that is actually visible (below the sticky header, right of the sticky names).
    const containerRect = container.getBoundingClientRect()
    const cardRect = card.getBoundingClientRect()
    const visibleCenterX = containerRect.left + NAME_COLUMN_WIDTH + (containerRect.width - NAME_COLUMN_WIDTH) / 2
    const visibleCenterY = containerRect.top + TIMELINE_HEADER_HEIGHT + (containerRect.height - TIMELINE_HEADER_HEIGHT) / 2
    container.scrollLeft += cardRect.left + cardRect.width / 2 - visibleCenterX
    container.scrollTop += cardRect.top + cardRect.height / 2 - visibleCenterY
  }, [focusEntryId])

  /** The day and the time of day under the pointer within a row's timeline, snapped. */
  function pointAt(event: ReactMouseEvent<HTMLDivElement>): { dateIso: string; minutes: number } {
    return pointAtOffset(layout, event.clientX - event.currentTarget.getBoundingClientRect().left)
  }

  /** Whether something can be added at this point of a row: its open hours, or anywhere when overtime is possible. */
  function canAddAt(rowId: string, dateIso: string, minutes: number): boolean {
    return allowAddInClosedTime || isOpenAt(openHoursOf(rowId, dateIso), minutes)
  }

  function handleMouseMove(event: ReactMouseEvent<HTMLDivElement>, rowId: string) {
    if (!canAdd) {
      return
    }

    const { dateIso, minutes } = pointAt(event)
    setHover(canAddAt(rowId, dateIso, minutes) ? { rowId, dateIso, minutes } : null)
  }

  function handleMouseLeave() {
    setHover(null)
  }

  function handleClick(event: ReactMouseEvent<HTMLDivElement>, row: CalendarRow) {
    if (!canAdd) {
      return
    }

    const { dateIso, minutes } = pointAt(event)
    if (!canAddAt(row.id, dateIso, minutes)) {
      return
    }

    const inClosedTime = !isOpenAt(openHoursOf(row.id, dateIso), minutes)

    // With one thing to add there is nothing to choose from: no menu, straight to the form.
    if (addActions.length === 1) {
      addActions[0].onSelect({ rowId: row.id, minutes, dateIso, inClosedTime })
      return
    }

    setPopover({ rowId: row.id, dateIso, minutes, inClosedTime, top: event.clientY, left: event.clientX })
  }

  function handlePopoverClose() {
    setPopover(null)
  }

  function handleAddClick(action: CalendarAddAction) {
    if (!popover) {
      return
    }
    action.onSelect({
      rowId: popover.rowId,
      minutes: popover.minutes,
      dateIso: popover.dateIso,
      inClosedTime: popover.inClosedTime,
    })
    setPopover(null)
  }

  /** Where a moment of a day lies on the timeline, in px from its start. */
  function xOf(dateIso: string, minutes: number): number {
    return layoutXOf(layout, dateIso, minutes)
  }

  return (
    <Box>
      <Box
        ref={scrollRef}
        onScroll={handleScroll}
        sx={{
          overflow: 'auto',
          maxHeight,
          border: tableBorder,
          borderRadius: '12px',
          backgroundColor: 'background.paper',
          // The horizontal bar is the timeline's own (below the grid): the browser's would hold on to the mouse. Once the
          // browser's bars are styled at all the vertical one has to be drawn here too.
          '&::-webkit-scrollbar': { height: 0, width: 10 },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled', borderRadius: '5px' },
          '&::-webkit-scrollbar-thumb:hover': { bgcolor: 'text.secondary' },
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', width: NAME_COLUMN_WIDTH + totalWidth }}>
          <Box sx={{ display: 'flex', position: 'sticky', top: 0, zIndex: 3 }}>
            <Box
              sx={{
                width: NAME_COLUMN_WIDTH,
                flexShrink: 0,
                position: 'sticky',
                left: 0,
                zIndex: 4,
                height: TIMELINE_HEADER_HEIGHT,
                bgcolor: 'background.default',
                borderRight: '1px solid',
                borderRightColor: 'divider',
                borderBottom: tableBorder,
              }}
            />
            <TimelineHeader layout={layout} todayIso={todayIso} nowLeft={nowLeft} />
          </Box>

          {rows.length === 0 && (
            <Box sx={{ p: 4 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {emptyRowsText}
              </Typography>
            </Box>
          )}

          {rows.map((row) => {
            const isHovered = !isDragging && hover?.rowId === row.id

            return (
              <Box key={row.id} sx={{ display: 'flex' }}>
                <Box
                  sx={{
                    width: NAME_COLUMN_WIDTH,
                    flexShrink: 0,
                    position: 'sticky',
                    left: 0,
                    zIndex: 2,
                    height: ROW_HEIGHT,
                    bgcolor: 'background.paper',
                    borderRight: '1px solid',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 2,
                  }}
                >
                  <Box
                    aria-hidden
                    sx={(theme) => ({
                      width: 32,
                      height: 32,
                      flexShrink: 0,
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: 'primary.dark',
                    })}
                  >
                    <RowIcon fontSize="small" />
                  </Box>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                    {row.name}
                  </Typography>
                </Box>

                <TimelineDropRow
                  rowId={row.id}
                  width={totalWidth}
                  clickable={canAdd && isHovered}
                  onMouseMove={(event) => handleMouseMove(event, row.id)}
                  onMouseLeave={handleMouseLeave}
                  onClick={(event) => handleClick(event, row)}
                >
                  {layout.map((day, dayIndex) => {
                    const { dateIso } = day
                    // The shaded parts of this row on this day: before its opening and after its closing, or all of a day off.
                    const rowOpen = openHoursOf(row.id, dateIso)

                    return (
                      <Box
                        key={dateIso}
                        sx={{ position: 'absolute', top: 0, bottom: 0, left: day.left, width: day.width, boxShadow: dayStartLine(dayIndex) }}
                      >
                        {closedSpansOf(rowOpen, day).map((span) => (
                          <Box
                            key={span.startMinutes}
                            aria-hidden
                            sx={(theme) => ({
                              position: 'absolute',
                              top: 0,
                              bottom: 0,
                              left: (span.startMinutes - day.startMinutes) * PX_PER_MINUTE,
                              width: (span.endMinutes - span.startMinutes) * PX_PER_MINUTE,
                              bgcolor: closedTimeColor(theme),
                              pointerEvents: 'none',
                            })}
                          />
                        ))}

                        {(piecesByRowAndDay.get(`${row.id}|${dateIso}`) ?? []).map(({ entry, segment }) => (
                          <CalendarEntryCard
                            key={entry.id}
                            entry={entry}
                            segment={segment}
                            dateIso={dateIso}
                            range={day}
                            openHours={rowOpen}
                            labels={entryLabels}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onHoverStart={() => setHover(null)}
                            disabled={!isEntryEditable(entry)}
                            highlighted={entry.id === focusEntryId}
                          />
                        ))}
                      </Box>
                    )
                  })}

                  {/* The current time: one line running down through all the rows (each draws its own part). */}
                  {nowLeft !== null && (
                    <Box
                      aria-hidden
                      sx={{
                        position: 'absolute',
                        top: 0,
                        bottom: '-1px',
                        left: nowLeft,
                        width: '2px',
                        transform: 'translateX(-1px)',
                        bgcolor: 'now.main',
                        zIndex: 2,
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {dropPlaceholder?.rowId === row.id && days.includes(dropPlaceholder.dateIso) && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: xOf(dropPlaceholder.dateIso, dropPlaceholder.minutes),
                        width: Math.max(dropPlaceholder.durationMinutes * PX_PER_MINUTE, 8),
                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.2),
                        borderLeft: '2px solid',
                        borderColor: 'primary.main',
                        pointerEvents: 'none',
                      }}
                    >
                      {/* At the bottom so it doesn't sit under the drag overlay's text. */}
                      <Typography
                        variant="caption"
                        sx={{ position: 'absolute', bottom: 0, left: 0, px: '4px', color: 'primary.dark', fontWeight: 600 }}
                      >
                        {minutesToLabel(dropPlaceholder.minutes)}
                      </Typography>
                    </Box>
                  )}

                  {isHovered && hover && (
                    <>
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          bottom: 0,
                          left: xOf(hover.dateIso, hover.minutes),
                          width: '2px',
                          bgcolor: 'primary.main',
                          pointerEvents: 'none',
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '50%',
                          left: xOf(hover.dateIso, hover.minutes),
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          bgcolor: 'primary.main',
                          transform: 'translate(-50%, -50%)',
                          pointerEvents: 'none',
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 2,
                          left: xOf(hover.dateIso, hover.minutes) + 6,
                          px: '4px',
                          borderRadius: '6px',
                          bgcolor: 'primary.main',
                          color: 'primary.contrastText',
                          pointerEvents: 'none',
                        }}
                      >
                        <Typography variant="caption" sx={{ color: 'inherit' }}>
                          {minutesToLabel(hover.minutes)}
                        </Typography>
                      </Box>
                    </>
                  )}
                </TimelineDropRow>
              </Box>
            )
          })}
        </Box>
      </Box>

      <TimelineScrollbar scrollRef={scrollRef} days={days} />

      <AddActionsPopover
        position={popover ? { top: popover.top, left: popover.left } : null}
        actions={addActions}
        onSelect={handleAddClick}
        onClose={handlePopoverClose}
      />
    </Box>
  )
}
