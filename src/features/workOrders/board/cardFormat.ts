import { DateTime } from 'luxon'
import type { JobSummary } from '../types'

/** "3 d. ago" for an UTC instant; the exact moment goes in a tooltip. */
export function relativeShort(iso: string | null): string | null {
  if (!iso) {
    return null
  }

  return DateTime.fromISO(iso, { zone: 'utc' }).toRelative({ style: 'short' })
}

/**
 * When the order's next job starts, in the shop's zone: "today, 14:00", "tomorrow, 09:30", or the date for anything
 * later. Null when no job is still ahead, since a past one says nothing about what is going to happen.
 */
export function nextVisitLabel(jobs: JobSummary[], zone: string, now: DateTime = DateTime.now()): string | null {
  const upcoming = jobs
    .map((job) => DateTime.fromISO(job.scheduledTime, { zone: 'utc' }).setZone(zone))
    .filter((start) => start.isValid && start >= now)
    .sort((a, b) => a.toMillis() - b.toMillis())[0]

  if (!upcoming) {
    return null
  }

  const days = Math.round(upcoming.startOf('day').diff(now.setZone(zone).startOf('day'), 'days').days)
  const day = days <= 1 ? (upcoming.toRelativeCalendar({ base: now.setZone(zone) }) ?? '') : upcoming.toFormat('d MMM')

  return `${day.charAt(0).toUpperCase()}${day.slice(1)}, ${upcoming.toFormat('HH:mm')}`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}
