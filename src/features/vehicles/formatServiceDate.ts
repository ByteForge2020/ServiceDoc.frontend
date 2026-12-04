import { DateTime } from 'luxon'

/** A plain calendar date from the API (yyyy-MM-dd) in the user's language; "—" without one. It carries no time zone, so none is applied. */
export function formatServiceDate(value: string | null, language: string): string {
  if (!value) {
    return '—'
  }

  return DateTime.fromISO(value).setLocale(language).toLocaleString(DateTime.DATE_SHORT)
}

/** Whole days from today in the shop's zone to a plain date: negative for a date in the past; null without a date. */
export function daysFromToday(value: string | null, zone: string): number | null {
  if (!value) {
    return null
  }

  const today = DateTime.now().setZone(zone).startOf('day')
  const date = DateTime.fromISO(value, { zone }).startOf('day')

  return Math.round(date.diff(today, 'days').days)
}
