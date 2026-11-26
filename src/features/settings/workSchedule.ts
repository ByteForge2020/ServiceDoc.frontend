import type { DaySchedule } from '../../api/appointmentSettingsApi'

/** A working day that opens at or after the time it closes: not a stretch of time. */
export function isInvalidDay(day: DaySchedule): boolean {
  return day.isEnabled && day.openingTimeMinutes >= day.closingTimeMinutes
}

export function hasInvalidDay(schedule: DaySchedule[]): boolean {
  return schedule.some(isInvalidDay)
}

/** The schedule with one day changed. */
export function updateScheduleDay(schedule: DaySchedule[], dayOfWeek: number, patch: Partial<DaySchedule>): DaySchedule[] {
  return schedule.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, ...patch } : day))
}
