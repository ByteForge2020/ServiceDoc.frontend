import { DateTime } from 'luxon'

/** "3 d. ago" for an UTC instant; the exact moment goes in a tooltip. */
export function relativeShort(iso: string | null): string | null {
  if (!iso) {
    return null
  }

  return DateTime.fromISO(iso, { zone: 'utc' }).toRelative({ style: 'short' })
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}
