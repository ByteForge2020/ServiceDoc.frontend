import type { DateTime } from 'luxon'

/** "Wednesday, 18 November" in the interface language, with a capital first letter (Russian weekdays come in lower case). */
export function formatWeekdayDate(date: DateTime, language: string): string {
  const label = date.setLocale(language).toFormat('cccc, d MMMM')
  return label.charAt(0).toUpperCase() + label.slice(1)
}
