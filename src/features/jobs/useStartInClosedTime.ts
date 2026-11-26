import type { DateTime } from 'luxon'
import type { DaySchedule } from '../../api/appointmentSettingsApi'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import { isClosedAtStart } from './workingHours'

/**
 * Whether a booking that starts at `startMinutes` of `startDate` starts when nobody works: by `schedule` (the employee's
 * hours), else the location's. An overtime booking is counted on the clock, so it may start at any time.
 */
export function useStartInClosedTime(
  startDate: DateTime,
  startMinutes: number,
  schedule: DaySchedule[] | undefined,
  overtime: boolean,
): boolean {
  const { data: settings } = useAppointmentSettingsQuery()

  return !overtime && startDate.isValid && isClosedAtStart(schedule ?? settings?.schedule, startDate.weekday, startMinutes)
}
