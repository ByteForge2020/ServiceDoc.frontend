import { DateTime } from 'luxon'
import type { DaySchedule } from '../../api/appointmentSettingsApi'
import { MINUTES_PER_DAY } from './gridConstants'
import type { CalendarEntry } from './types'
import type { ScheduledSpan, TimeRange } from './workingHours'

/**
 * The part of an entry that falls on one day. A planned duration counts working hours only: the time the shop is
 * closed (nights, days off) pauses it, and it goes on from the next opening. So an entry longer than what is left of its
 * working day is drawn on every working day it runs through, one segment each. An overtime job is the exception: it is
 * counted straight through on the clock (one segment per calendar day it touches, cut at midnight). The entry itself
 * stays one record; only what is drawn is split.
 */
export interface EntrySegment {
  /** Minutes from the day's midnight, within [0, 1440]. */
  startMinutes: number
  endMinutes: number
  /** The entry began on an earlier day. */
  continuesBefore: boolean
  /** The entry runs on into a later day. */
  continuesAfter: boolean
  /** The piece before this one ends at midnight and this one starts at it: on a timeline of days side by side they join up. */
  joinsPrevious?: boolean
  /** The piece after this one starts at midnight right where this one ends. */
  joinsNext?: boolean
  /** The whole span of the entry as text, e.g. "14:40 – 16 нояб., 15:10"; the same on each of its segments. */
  rangeLabel: string
  /** The entry is an overtime job: drawn straight through the closed time, never stretching the time scale. */
  isOvertime: boolean
  /** Where the whole entry starts and ends, as text with the date ("24 нояб., 16:00"), and as dates; the same on each segment. */
  startLabel: string
  endLabel: string
  startDateIso: string
  endDateIso: string
}

/** An entry together with the part of it that a calendar draws. */
export interface PlacedEntry {
  entry: CalendarEntry
  segment: EntrySegment
}

/** One working stretch of an entry on one day. */
interface WorkInterval {
  dateIso: string
  startMinutes: number
  endMinutes: number
}

/** Where an entry is drawn: its working stretches, in order. */
export interface EntryPlan {
  intervals: WorkInterval[]
  rangeLabel: string
  isOvertime: boolean
  startLabel: string
  endLabel: string
  startDateIso: string
  endDateIso: string
}

// A guard against a pathological duration: the walk over the days stops here.
const MAX_DAYS_WALKED = 1000

function minutesBetween(from: DateTime, to: DateTime): number {
  return Math.round(to.diff(from, 'minutes').minutes)
}

/** The time as it runs on the clock, from the start: used where there are no working hours to count by. */
function clockIntervals(start: DateTime, durationMinutes: number): WorkInterval[] {
  const end = start.plus({ minutes: durationMinutes })
  const intervals: WorkInterval[] = []

  for (let day = start.startOf('day'); day < end && intervals.length < MAX_DAYS_WALKED; day = day.plus({ days: 1 }).startOf('day')) {
    const dayEnd = day.plus({ days: 1 })
    const from = start > day ? start : day
    const to = end < dayEnd ? end : dayEnd
    intervals.push({ dateIso: day.toISODate()!, startMinutes: minutesBetween(day, from), endMinutes: minutesBetween(day, to) })
  }

  return intervals
}

function openDaysOf(schedule: DaySchedule[] | undefined): Map<number, DaySchedule> {
  return new Map(
    (schedule ?? [])
      .filter((day) => day.isEnabled && day.openingTimeMinutes < day.closingTimeMinutes)
      .map((day) => [day.dayOfWeek, day]),
  )
}

/** The working hours between `start` and `until`: where a booking that holds its bay up to `until` is drawn. */
function workIntervalsUntil(start: DateTime, until: DateTime, schedule: DaySchedule[] | undefined): WorkInterval[] {
  const openDays = openDaysOf(schedule)

  if (openDays.size === 0) {
    return clockIntervals(start, minutesBetween(start, until))
  }

  const intervals: WorkInterval[] = []

  let day = start.startOf('day')
  for (let walked = 0; walked < MAX_DAYS_WALKED && day < until; walked++, day = day.plus({ days: 1 }).startOf('day')) {
    // Sunday is 0 in the settings; luxon counts it as 7.
    const openDay = openDays.get(day.weekday % 7)
    if (!openDay) {
      continue
    }

    const open = day.plus({ minutes: openDay.openingTimeMinutes })
    const close = day.plus({ minutes: openDay.closingTimeMinutes })
    const from = start > open ? start : open
    const to = until < close ? until : close
    if (from >= to) {
      continue
    }

    const startMinutes = minutesBetween(day, from)
    intervals.push({ dateIso: day.toISODate()!, startMinutes, endMinutes: startMinutes + minutesBetween(from, to) })
  }

  return intervals
}

/** When the last of the intervals ends. */
function endOf(intervals: WorkInterval[], zone: string): DateTime | null {
  const last = intervals[intervals.length - 1]

  return last ? DateTime.fromISO(last.dateIso, { zone }).plus({ minutes: last.endMinutes }) : null
}

/**
 * Counts `durationMinutes` of work from `start` through the shop's working hours. Work starts at `start`, or at the
 * next opening when that is outside them. Without any working day it runs on the clock.
 */
function workIntervals(start: DateTime, durationMinutes: number, schedule: DaySchedule[] | undefined): WorkInterval[] {
  const openDays = openDaysOf(schedule)

  if (openDays.size === 0) {
    return clockIntervals(start, durationMinutes)
  }

  const intervals: WorkInterval[] = []
  let remaining = durationMinutes

  let day = start.startOf('day')
  for (let walked = 0; walked < MAX_DAYS_WALKED; walked++, day = day.plus({ days: 1 }).startOf('day')) {
    // Sunday is 0 in the settings; luxon counts it as 7.
    const openDay = openDays.get(day.weekday % 7)
    if (!openDay) {
      continue
    }

    const open = day.plus({ minutes: openDay.openingTimeMinutes })
    const close = day.plus({ minutes: openDay.closingTimeMinutes })
    const from = start > open ? start : open
    if (from >= close) {
      continue
    }

    const take = Math.min(remaining, minutesBetween(from, close))
    const startMinutes = minutesBetween(day, from)
    intervals.push({ dateIso: day.toISODate()!, startMinutes, endMinutes: startMinutes + take })

    remaining -= take
    if (remaining <= 0) {
      return intervals
    }
  }

  return clockIntervals(start, durationMinutes)
}

/** The whole span of the entry: as one line, and its start and end with their dates. */
function describeSpan(
  intervals: WorkInterval[],
  zone: string,
): { rangeLabel: string; startLabel: string; endLabel: string; startDateIso: string; endDateIso: string } {
  const first = intervals[0]
  const last = intervals[intervals.length - 1]
  const startsAt = DateTime.fromISO(first.dateIso, { zone }).plus({ minutes: first.startMinutes })
  const endsAt = DateTime.fromISO(last.dateIso, { zone }).plus({ minutes: last.endMinutes })

  return {
    rangeLabel: `${startsAt.toFormat('HH:mm')} – ${endsAt.toFormat(first.dateIso === last.dateIso ? 'HH:mm' : 'd LLL, HH:mm')}`,
    startLabel: startsAt.toFormat('d LLL, HH:mm'),
    endLabel: endsAt.toFormat('d LLL, HH:mm'),
    startDateIso: first.dateIso,
    endDateIso: last.dateIso,
  }
}

/**
 * Where work booked from `start` really begins and ends once the closed time is skipped: it begins at `start`, or at the
 * next opening when `start` is outside the working hours. Counted exactly as the calendars draw it (and the server
 * keeps the booking). `schedule` undefined (still loading) counts on the clock. An `overtime` job is counted straight
 * through on the clock from `start`, whatever the schedule.
 */
export function workSpan(
  start: DateTime,
  durationMinutes: number,
  schedule: DaySchedule[] | undefined,
  zone: string,
  overtime = false,
): { begin: DateTime; end: DateTime } {
  const intervals = overtime ? clockIntervals(start, durationMinutes) : workIntervals(start, durationMinutes, schedule)

  if (intervals.length === 0) {
    return { begin: start, end: start }
  }

  const first = intervals[0]
  const last = intervals[intervals.length - 1]

  return {
    begin: DateTime.fromISO(first.dateIso, { zone }).plus({ minutes: first.startMinutes }),
    end: DateTime.fromISO(last.dateIso, { zone }).plus({ minutes: last.endMinutes }),
  }
}

/** When work booked from `start` goes on after the closed time paused it; null when it runs without a pause. */
export function workResumeAt(
  start: DateTime,
  durationMinutes: number,
  schedule: DaySchedule[] | undefined,
  zone: string,
): DateTime | null {
  const next = workIntervals(start, durationMinutes, schedule)[1]

  return next ? DateTime.fromISO(next.dateIso, { zone }).plus({ minutes: next.startMinutes }) : null
}

/**
 * The working hours an entry is counted by: one schedule for all of them (the service bays: the location's), or one per
 * entry (a technician's job: the technician's own). `undefined` while they are loading.
 */
export type EntrySchedule = DaySchedule[] | undefined | ((entry: CalendarEntry) => DaySchedule[] | undefined)

/** Works out where each entry is drawn, from the working hours it is counted by. */
export function planEntries(entries: CalendarEntry[], schedule: EntrySchedule, zone: string): Map<string, EntryPlan> {
  return new Map(
    entries.map((entry) => {
      const start = DateTime.fromISO(entry.scheduledTime, { zone: 'utc' }).setZone(zone)
      const entrySchedule = typeof schedule === 'function' ? schedule(entry) : schedule
      // An overtime job runs straight through on the clock: the closed time does not pause it.
      const ownIntervals = entry.isOvertime
        ? clockIntervals(start, entry.scheduledDurationMinutes)
        : workIntervals(start, entry.scheduledDurationMinutes, entrySchedule)

      // A booking holds its bay until the last employee of its slot is done, which can be later than its own end.
      const until = entry.occupiedUntil ? DateTime.fromISO(entry.occupiedUntil, { zone: 'utc' }).setZone(zone) : null
      const heldIntervals = !until
        ? []
        : entry.isOvertime
          ? clockIntervals(start, minutesBetween(start, until))
          : workIntervalsUntil(start, until, entrySchedule)
      const heldEnd = endOf(heldIntervals, zone)
      const ownEnd = endOf(ownIntervals, zone)
      const intervals = heldEnd && (!ownEnd || heldEnd > ownEnd) ? heldIntervals : ownIntervals

      return [
        entry.id,
        {
          intervals,
          ...describeSpan(intervals.length > 0 ? intervals : clockIntervals(start, 1), zone),
          isOvertime: entry.isOvertime,
        },
      ]
    }),
  )
}

/** The entries' segments on `dateIso`, in the order of `entries`. */
export function placeEntriesOnDay(
  entries: CalendarEntry[],
  dateIso: string,
  plans: Map<string, EntryPlan>,
): PlacedEntry[] {
  return entries.flatMap((entry) => {
    const plan = plans.get(entry.id)
    if (!plan) {
      return []
    }

    return plan.intervals.flatMap((interval, index) =>
      interval.dateIso === dateIso
        ? [
            {
              entry,
              segment: {
                startMinutes: interval.startMinutes,
                endMinutes: interval.endMinutes,
                continuesBefore: index > 0,
                continuesAfter: index < plan.intervals.length - 1,
                rangeLabel: plan.rangeLabel,
                isOvertime: plan.isOvertime,
                startLabel: plan.startLabel,
                endLabel: plan.endLabel,
                startDateIso: plan.startDateIso,
                endDateIso: plan.endDateIso,
              },
            },
          ]
        : [],
    )
  })
}

/** A piece of an entry together with the day it is on. */
export interface PlacedEntryOnDay extends PlacedEntry {
  dateIso: string
}

/** Whether two intervals of an entry meet at midnight: the first ends the day, the second starts the next one. */
function meetAtMidnight(first: WorkInterval | undefined, second: WorkInterval | undefined): boolean {
  return (
    !!first &&
    !!second &&
    first.endMinutes === MINUTES_PER_DAY &&
    second.startMinutes === 0 &&
    DateTime.fromISO(first.dateIso).plus({ days: 1 }).toISODate() === second.dateIso
  )
}

/** The pieces of the entries on each of `days` (the day calendar shows several at once), in the order of `entries`. */
export function placeEntriesInDays(
  entries: CalendarEntry[],
  days: string[],
  plans: Map<string, EntryPlan>,
): PlacedEntryOnDay[] {
  const shown = new Set(days)

  return entries.flatMap((entry) => {
    const plan = plans.get(entry.id)
    if (!plan) {
      return []
    }

    return plan.intervals.flatMap((interval, index) =>
      shown.has(interval.dateIso)
        ? [
            {
              entry,
              dateIso: interval.dateIso,
              segment: {
                startMinutes: interval.startMinutes,
                endMinutes: interval.endMinutes,
                continuesBefore: index > 0,
                continuesAfter: index < plan.intervals.length - 1,
                joinsPrevious: meetAtMidnight(plan.intervals[index - 1], interval),
                joinsNext: meetAtMidnight(interval, plan.intervals[index + 1]),
                rangeLabel: plan.rangeLabel,
                isOvertime: plan.isOvertime,
                startLabel: plan.startLabel,
                endLabel: plan.endLabel,
                startDateIso: plan.startDateIso,
                endDateIso: plan.endDateIso,
              },
            },
          ]
        : [],
    )
  })
}

/** Whether the entry is drawn in more than one piece, i.e. it doesn't fit in one day. While dragged it is shown as one cell (see compactDrag). */
export function isMultiPiece(segment: EntrySegment): boolean {
  return segment.continuesBefore || segment.continuesAfter
}

/** Whether a segment touches the open hours. */
function overlapsOpenHours(segment: EntrySegment, open: TimeRange): boolean {
  return segment.startMinutes < open.endMinutes && segment.endMinutes > open.startMinutes
}

/**
 * What a segment asks of the time scale so that it isn't hidden. A segment that overlaps the open hours is drawn cut
 * to them, so it asks for nothing. One entirely outside them is drawn as it is: its own start (and end) must be on
 * the scale. A segment that goes on past midnight (or came from before it) doesn't stretch the scale to the day's
 * edge: only its own end (or start) has to be visible.
 */
export function segmentSpan(segment: EntrySegment, open: TimeRange | null = null): ScheduledSpan {
  // An overtime job never stretches the scale: it is cut at the edge of what is drawn, with an arrow where it goes on.
  if (segment.isOvertime || (open && overlapsOpenHours(segment, open))) {
    return { startMinutes: null, endMinutes: null }
  }

  return {
    startMinutes: segment.continuesBefore ? (segment.continuesAfter ? null : segment.endMinutes - 1) : segment.startMinutes,
    endMinutes: segment.continuesAfter ? (segment.continuesBefore ? null : segment.startMinutes + 1) : segment.endMinutes,
  }
}

/** A segment cut to the stretch of the day a calendar draws. */
export interface VisiblePart {
  startMinutes: number
  endMinutes: number
  /** It goes on before the drawn part: into the cut-off time, or from the previous day. */
  cutBefore: boolean
  /** It goes on after the drawn part: into the cut-off time, or into the next day. */
  cutAfter: boolean
}

/**
 * The part of a segment that is drawn. It is cut to the open hours when it touches them, so a long entry doesn't
 * stretch over the closed time: it stops at closing and goes on from opening the next day. One entirely in closed
 * time is drawn as it is (cut to `range`), so it is never hidden. Null when none of it is drawn.
 */
export function visiblePart(
  segment: EntrySegment,
  range: TimeRange,
  open: TimeRange | null = null,
): VisiblePart | null {
  // An overtime job is drawn straight through the closed time, cut only at the edge of the drawn range.
  const clip =
    !segment.isOvertime && open && overlapsOpenHours(segment, open)
      ? { startMinutes: Math.max(open.startMinutes, range.startMinutes), endMinutes: Math.min(open.endMinutes, range.endMinutes) }
      : range

  const startMinutes = Math.max(segment.startMinutes, clip.startMinutes)
  const endMinutes = Math.min(segment.endMinutes, clip.endMinutes)

  if (endMinutes <= startMinutes) {
    return null
  }

  return {
    startMinutes,
    endMinutes,
    cutBefore: segment.continuesBefore || segment.startMinutes < clip.startMinutes,
    cutAfter: segment.continuesAfter || segment.endMinutes > clip.endMinutes,
  }
}
