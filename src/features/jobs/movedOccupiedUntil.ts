import { DateTime } from 'luxon'

/**
 * Where a booking's "held until" goes when the booking is moved, for the card shown before the server answers (the real
 * value comes back with the next load: it counts working hours, so this shift is only close).
 */
export function movedOccupiedUntil(occupiedUntil: string | undefined, from: string, to: string): string | undefined {
  if (!occupiedUntil) {
    return undefined
  }

  const shiftMs = DateTime.fromISO(to).toMillis() - DateTime.fromISO(from).toMillis()

  return DateTime.fromISO(occupiedUntil).plus({ milliseconds: shiftMs }).toUTC().toISO() ?? undefined
}
