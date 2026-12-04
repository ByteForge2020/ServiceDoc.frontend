import { MINUTES_PER_DAY, PX_PER_MINUTE, SLOT_MINUTES, SNAP_MINUTES } from './gridConstants'
import type { TimeRange } from './workingHours'

// The grey stretch kept beyond the working hours, or beyond the outermost entry of the day when it lies outside them.
const RANGE_PADDING_MINUTES = 4 * 60
const MIN_RANGE_MINUTES = 2 * SLOT_MINUTES

/** One day of the timeline: the stretch of it that is drawn, and where that lies from the start of the first day. */
export interface DayLayout {
  dateIso: string
  startMinutes: number
  endMinutes: number
  /** Where the day begins, in px from the start of the timeline. */
  left: number
  width: number
}

/**
 * The stretch of a day that is drawn: its working hours (`base`), widened to the outermost entry when that lies outside
 * them, and four hours of grey beyond either end (so the day doesn't change at every step of the scroll). An entry running through midnight reaches the edge of the day, so the day
 * is drawn up to it and the next one from it.
 */
export function visibleDayRange(base: TimeRange, outermostEntry: TimeRange | null): TimeRange {
  const start = Math.min(base.startMinutes, outermostEntry?.startMinutes ?? base.startMinutes)
  const end = Math.max(base.endMinutes, outermostEntry?.endMinutes ?? base.endMinutes)

  // Rounded outwards to the half hours the time labels stand on.
  const startMinutes = Math.floor(Math.max(start - RANGE_PADDING_MINUTES, 0) / SLOT_MINUTES) * SLOT_MINUTES
  const endMinutes = Math.ceil(Math.min(end + RANGE_PADDING_MINUTES, MINUTES_PER_DAY) / SLOT_MINUTES) * SLOT_MINUTES

  return { startMinutes, endMinutes: Math.min(Math.max(endMinutes, startMinutes + MIN_RANGE_MINUTES), MINUTES_PER_DAY) }
}

export function buildDayLayout(days: string[], ranges: Map<string, TimeRange>): DayLayout[] {
  let left = 0

  return days.map((dateIso) => {
    const { startMinutes, endMinutes } = ranges.get(dateIso) ?? { startMinutes: 0, endMinutes: MINUTES_PER_DAY }
    const width = (endMinutes - startMinutes) * PX_PER_MINUTE
    const day = { dateIso, startMinutes, endMinutes, left, width }
    left += width

    return day
  })
}

export function layoutWidth(layout: DayLayout[]): number {
  const last = layout[layout.length - 1]
  return last ? last.left + last.width : 0
}

/** Where a time of a day lies on the timeline, in px from its start. */
export function xOf(layout: DayLayout[], dateIso: string, minutes: number): number {
  const day = layout.find((item) => item.dateIso === dateIso)
  return day ? day.left + (minutes - day.startMinutes) * PX_PER_MINUTE : 0
}

/** The day and the time of day at a distance (px) from the start of the timeline, snapped to the grid's step. */
export function pointAtOffset(layout: DayLayout[], offsetPx: number): { dateIso: string; minutes: number } {
  const offset = Math.min(Math.max(offsetPx, 0), Math.max(layoutWidth(layout) - 1, 0))
  const day = layout.find((item) => offset < item.left + item.width) ?? layout[layout.length - 1]
  const snapped = Math.round((day.startMinutes + (offset - day.left) / PX_PER_MINUTE) / SNAP_MINUTES) * SNAP_MINUTES

  return {
    dateIso: day.dateIso,
    minutes: Math.min(Math.max(snapped, day.startMinutes), day.endMinutes - SNAP_MINUTES),
  }
}
