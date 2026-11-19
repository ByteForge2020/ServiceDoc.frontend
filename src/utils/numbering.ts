import { DateTime } from 'luxon'
import type { NumberPrefixType } from '../app/shop/shopApi'

/** The longest work order or appointment number a person can type (the server enforces the same limit). */
export const MANUAL_NUMBER_MAX_LENGTH = 15

export const CUSTOM_PREFIX_MAX_LENGTH = 10

/** The most digits "Start from" takes; the numbers themselves may grow past it (the server only has the database type's limit). */
export const START_NUMBER_MAX_DIGITS = 9

/**
 * What an automatically assigned number starts with: the shop's own text, or the current year / month and year in the
 * shop's time zone, followed by a dash. Mirrors the server (NumberSequence.BuildPrefix), which has the final say.
 */
export function buildNumberPrefix(
  type: NumberPrefixType,
  customPrefix: string,
  zone: string,
  now: DateTime = DateTime.now(),
): string {
  if (type === 'Custom') {
    return customPrefix.trim()
  }

  const local = now.setZone(zone)

  return type === 'CurrentYear' ? `${local.toFormat('yyyy')}-` : `${local.toFormat('MM/yyyy')}-`
}

/**
 * What typing in "Start from" keeps: digits only (so nothing negative or fractional), no leading zeros (so "00001" is
 * just "1") and at most `maxDigits` of them (9, unless the shop's numbers have already grown past that: then as many as
 * the next number has, so the value shown can still be edited). Empty stays empty.
 */
export function sanitizeStartNumber(value: string, maxDigits: number = START_NUMBER_MAX_DIGITS): string {
  return value.replace(/\D/g, '').replace(/^0+/, '').slice(0, maxDigits)
}

/** The number in a "Start from" field, or null while it is empty. */
export function parseStartNumber(value: string): number | null {
  return value ? Number(value) : null
}
