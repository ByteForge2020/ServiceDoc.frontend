import { DateTime } from 'luxon'

/** A UTC timestamp from the API as a date and time in the shop's time zone; "—" without one. */
export function formatShopDateTime(value: string | null, zone: string): string {
  if (!value) {
    return '—'
  }

  return DateTime.fromISO(value, { zone: 'utc' }).setZone(zone).toLocaleString(DateTime.DATETIME_MED)
}

/**
 * The same instant in two parts, for a table cell that stacks them: "8 дек." over "17:13". The year is only written for
 * another year than this one, since in a list of recent orders it is the same on every row.
 */
export function formatShopDateParts(value: string | null, zone: string): { date: string; time: string } | null {
  if (!value) {
    return null
  }

  const moment = DateTime.fromISO(value, { zone: 'utc' }).setZone(zone)
  const sameYear = moment.year === DateTime.now().setZone(zone).year

  return {
    date: moment.toLocaleString(sameYear ? { day: 'numeric', month: 'short' } : DateTime.DATE_MED),
    time: moment.toLocaleString(DateTime.TIME_24_SIMPLE),
  }
}
