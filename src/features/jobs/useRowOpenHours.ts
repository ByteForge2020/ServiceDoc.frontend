import { useCallback, useMemo } from 'react'
import { DateTime } from 'luxon'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import { MINUTES_PER_DAY } from './gridConstants'
import type { CalendarRow } from './types'
import { openHoursOf, weekOpenSpan, type RowSchedules, type TimeRange } from './workingHours'

const WHOLE_DAY: TimeRange = { startMinutes: 0, endMinutes: MINUTES_PER_DAY }

/**
 * The working hours of the rows of the day calendar on any date. A row follows its own hours when `rowSchedules` has
 * them, otherwise the location's. `openOn` is the hours a row can take new entries in (null: a day off); `usualSpan` the
 * hours the days usually run; `ready` whether the hours are known (until then nothing is closed).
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

  // Where the days usually run: what a day nobody works is drawn as (all of it grey).
  const usualSpan = useMemo(
    () =>
      settings
        ? weekOpenSpan((rows.length > 0 ? rows.map((row) => rowSchedules?.get(row.id) ?? settings.schedule) : [settings.schedule]).flat())
        : WHOLE_DAY,
    [rows, rowSchedules, settings],
  )

  return { ready, openOn, usualSpan }
}
