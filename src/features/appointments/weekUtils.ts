import { DateTime, Settings } from 'luxon'

export function mondayOfWeek(date: DateTime): DateTime {
  return date.minus({ days: date.weekday - 1 }).startOf('day')
}

export function weekDates(weekStartIso: string): string[] {
  const start = DateTime.fromISO(weekStartIso)
  return Array.from({ length: 7 }, (_, i) => start.plus({ days: i }).toISODate()!)
}

/**
 * The week as a range short enough to always fit one button: "21–27 декабря 2026 г." inside a month, "28 нояб. – 4 дек.
 * 2026 г." across two months, and across a year both years are written out, so the Russian "г." is dropped
 * ("28 дек. 2026 – 3 янв. 2027"): with it the range no longer fits.
 */
export function formatWeekRangeCompact(weekStartIso: string): string {
  const start = DateTime.fromISO(weekStartIso)
  const end = start.plus({ days: 6 })
  const month = start.month === end.month ? 'long' : 'short'
  const range = new Intl.DateTimeFormat(Settings.defaultLocale, { day: 'numeric', month, year: 'numeric' }).formatRange(
    start.toJSDate(),
    end.toJSDate(),
  )

  return start.year === end.year ? range : range.replace(/ г\./g, '')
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
