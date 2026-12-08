import type { TFunction } from 'i18next'
import { DateTime } from 'luxon'

/** Calendar days in the shop's time zone, as `yyyy-MM-dd`, both ends included; either end may be open. */
export interface DateRange {
  from: string | null
  to: string | null
}

export const DATE_PRESET_KEYS = ['today', 'yesterday', 'last7', 'last30', 'thisMonth', 'lastMonth'] as const
export type DatePresetKey = (typeof DATE_PRESET_KEYS)[number]

/**
 * What a date filter remembers: a quick range ("last 7 days") or a period of the user's own. A quick range is kept as
 * its name, not as the days it was on the day it was picked, so a filter that is stored for good still means "the last
 * 7 days" next week. `from` and `to` are only read when there is no preset.
 */
export interface DateFilter extends DateRange {
  preset: DatePresetKey | null
}

export const NO_DATE_FILTER: DateFilter = { preset: null, from: null, to: null }

const DAY_FORMAT = 'yyyy-MM-dd'

export function isDateFilterSet(filter: DateFilter): boolean {
  return filter.preset !== null || filter.from !== null || filter.to !== null
}

/** The days the filter covers today. */
export function resolveDateFilter(filter: DateFilter, zone: string): DateRange {
  return filter.preset ? dateRangePreset(filter.preset, zone) : { from: filter.from, to: filter.to }
}

/** For a chip: a quick range by its name, a period by its dates. */
export function formatDateFilter(filter: DateFilter, t: TFunction): string {
  return filter.preset ? t(`filters.presets.${filter.preset}`) : formatDateRange(filter, t)
}

export function dateRangePreset(key: DatePresetKey, zone: string): DateRange {
  const today = DateTime.now().setZone(zone).startOf('day')
  const day = (value: DateTime) => value.toFormat(DAY_FORMAT)

  switch (key) {
    case 'today':
      return { from: day(today), to: day(today) }
    case 'yesterday': {
      const yesterday = today.minus({ days: 1 })
      return { from: day(yesterday), to: day(yesterday) }
    }
    case 'last7':
      return { from: day(today.minus({ days: 6 })), to: day(today) }
    case 'last30':
      return { from: day(today.minus({ days: 29 })), to: day(today) }
    case 'thisMonth':
      return { from: day(today.startOf('month')), to: day(today) }
    case 'lastMonth': {
      const lastMonth = today.minus({ months: 1 })
      return { from: day(lastMonth.startOf('month')), to: day(lastMonth.endOf('month')) }
    }
  }
}

/** The range as the UTC instants the API takes: from the start of the first day up to (not including) the end of the last. */
export function dateRangeToUtcBounds(range: DateRange, zone: string): { from?: string; to?: string } {
  const from = range.from ? DateTime.fromISO(range.from, { zone }).startOf('day') : null
  const to = range.to ? DateTime.fromISO(range.to, { zone }).plus({ days: 1 }).startOf('day') : null

  return {
    from: from?.isValid ? (from.toUTC().toISO() ?? undefined) : undefined,
    to: to?.isValid ? (to.toUTC().toISO() ?? undefined) : undefined,
  }
}

export function parseDay(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  const parsed = DateTime.fromFormat(value, DAY_FORMAT)

  return parsed.isValid ? value : null
}

export function dayToDateTime(value: string | null): DateTime | null {
  return value ? DateTime.fromFormat(value, DAY_FORMAT) : null
}

export function dateTimeToDay(value: DateTime | null): string | null {
  return value?.isValid ? value.toFormat(DAY_FORMAT) : null
}

/** "1 Dec – 7 Dec", "from 1 Dec", "to 7 Dec"; one day on its own when both ends are the same. */
export function formatDateRange(range: DateRange, t: TFunction): string {
  if (range.from && range.to) {
    return range.from === range.to ? formatDay(range.from) : `${formatDay(range.from)} – ${formatDay(range.to)}`
  }

  if (range.from) {
    return t('filters.rangeFrom', { date: formatDay(range.from) })
  }

  return range.to ? t('filters.rangeTo', { date: formatDay(range.to) }) : ''
}

/** "1 Dec" in the current year, "1 Dec 2025" in another one. */
export function formatDay(value: string): string {
  const day = DateTime.fromFormat(value, DAY_FORMAT)
  const sameYear = day.year === DateTime.now().year

  return day.toLocaleString({ day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
}
