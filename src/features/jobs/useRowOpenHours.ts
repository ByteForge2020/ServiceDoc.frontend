import { useCallback, useMemo } from 'react'
import { DateTime } from 'luxon'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import { MINUTES_PER_DAY } from './gridConstants'
import type { CalendarRow } from './types'
import { openHoursOf, unionOpenSpan, weekOpenSpan, type RowSchedules, type TimeRange } from './workingHours'

const WHOLE_DAY: TimeRange = { startMinutes: 0, endMinutes: MINUTES_PER_DAY }
const FALLBACK_OPENING_MINUTES = 8 * 60
// The timeline opens this long before the earliest opening of the day, so the first hour isn't pressed against the edge.
const LEAD_MINUTES = 60

/**
 * The working hours of the rows of the day calendar on any date. A row follows its own hours when `rowSchedules` has
 * them, otherwise the location's. `openOn` is the hours a row can take new entries in (null: a day off); `focusMinutesOn`
 * where the timeline starts on a date; `ready` whether the hours are known (until then nothing is closed).
 */
export function useRowOpenHours(rows: CalendarRow[], rowSchedules?: RowSchedules) {
  const { data: settings } = useAppointmentSettingsQuery()
  const ready = settings !== undefined

  const openOn = useCallback(
    (rowId: string, dateIso: string): TimeRange | null => {
      if (!settings) {
        return WHOLE_DAY
      }

      // Sunday is 0 in the settings; luxon counts it as 7.
      const dayOfWeek = DateTime.fromISO(dateIso).weekday % 7
      const schedule = rowSchedules?.get(rowId) ?? settings.schedule

      return openHoursOf(schedule.find((day) => day.dayOfWeek === dayOfWeek))
    },
    [settings, rowSchedules],
  )

  const focusMinutesOn = useMemo(
    () => (dateIso: string): number => {
      const open = unionOpenSpan(rows.map((row) => openOn(row.id, dateIso)))
      // A day nobody works starts where the week usually does.
      const opening =
        open?.startMinutes ??
        (settings ? weekOpenSpan(settings.schedule).startMinutes : FALLBACK_OPENING_MINUTES)

      return Math.max(opening - LEAD_MINUTES, 0)
    },
    [rows, openOn, settings],
  )

  return { ready, openOn, focusMinutesOn }
}
