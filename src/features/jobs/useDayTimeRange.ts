import { useMemo } from 'react'
import { DateTime } from 'luxon'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import { segmentSpan, type PlacedEntry } from './entrySegments'
import { SLOT_MINUTES } from './gridConstants'
import type { CalendarRow } from './types'
import { gridTimeRange, openHoursOf, unionOpenSpan, weekOpenSpan, type RowSchedules, type TimeRange } from './workingHours'

/**
 * What the day calendar draws for `selectedDate`, from the working hours of the rows shown (each row has its own when
 * `rowSchedules` is given, otherwise all follow the location's): `range` is the stretch of the day shown (from the earliest
 * opening to the latest closing of the rows, the entries outside their hours, and a few closed columns around), and `openOf`
 * the hours that can take new entries in a row (null: a day off).
 */
export function useDayTimeRange(
  selectedDate: string,
  placed: PlacedEntry[],
  rows: CalendarRow[],
  rowSchedules?: RowSchedules,
): { range: TimeRange; openOf: (rowId: string) => TimeRange | null } {
  const { data: settings } = useAppointmentSettingsQuery()

  return useMemo(() => {
    // Sunday is 0 in the settings; luxon counts it as 7.
    const dayOfWeek = DateTime.fromISO(selectedDate).weekday % 7
    const scheduleOf = (rowId: string) => rowSchedules?.get(rowId) ?? settings?.schedule

    const openByRow = new Map(
      rows.map((row) => [
        row.id,
        settings ? openHoursOf(scheduleOf(row.id)?.find((day) => day.dayOfWeek === dayOfWeek)) : null,
      ]),
    )

    // A day nobody works shows the week's usual span of the rows, all of it closed.
    const base =
      unionOpenSpan([...openByRow.values()]) ??
      weekOpenSpan((rows.length > 0 ? rows.map((row) => scheduleOf(row.id) ?? []) : [settings?.schedule ?? []]).flat())

    // Only what is drawn (the rows shown) widens the stretch.
    const range = gridTimeRange(
      base,
      placed
        .filter(({ entry }) => openByRow.has(entry.rowId))
        .map(({ entry, segment }) => segmentSpan(segment, openByRow.get(entry.rowId) ?? null)),
      SLOT_MINUTES,
    )

    // Without settings (still loading) nothing is closed.
    return { range, openOf: (rowId: string) => (settings ? (openByRow.get(rowId) ?? null) : range) }
  }, [selectedDate, settings, rows, rowSchedules, placed])
}
