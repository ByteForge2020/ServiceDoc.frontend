import { DateTime, Settings } from 'luxon'

export function mondayOfWeek(date: DateTime): DateTime {
  return date.minus({ days: date.weekday - 1 }).startOf('day')
}

export function weekDates(weekStartIso: string): string[] {
  const start = DateTime.fromISO(weekStartIso)
  return Array.from({ length: 7 }, (_, i) => start.plus({ days: i }).toISODate()!)
}

/** The week as a range in the active language, with the year: "16 – 22 ноября 2026 г.", "November 16 – 22, 2026". */
export function formatWeekRangeLabel(weekStartIso: string): string {
  const start = DateTime.fromISO(weekStartIso)
  const end = start.plus({ days: 6 })

  return new Intl.DateTimeFormat(Settings.defaultLocale, { day: 'numeric', month: 'long', year: 'numeric' }).formatRange(
    start.toJSDate(),
    end.toJSDate(),
  )
}
