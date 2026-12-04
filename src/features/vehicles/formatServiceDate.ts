import { DateTime } from 'luxon'

/** A plain calendar date from the API (yyyy-MM-dd) in the user's language; "—" without one. It carries no time zone, so none is applied. */
export function formatServiceDate(value: string | null, language: string): string {
  if (!value) {
    return '—'
  }

  return DateTime.fromISO(value).setLocale(language).toLocaleString(DateTime.DATE_SHORT)
}
