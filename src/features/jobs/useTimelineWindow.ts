import { useMemo } from 'react'
import { DateTime } from 'luxon'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { localDateAndMinutesToUtcIso } from '../../utils/timeGrid'
import { BUFFER_DAYS, FETCH_BUFFER_DAYS, MINUTES_PER_DAY } from './gridConstants'
import { LOOKBACK_DAYS } from './useCalendarRange'

/** The days the day calendar shows, and what its entries are fetched with. */
export interface TimelineWindow {
  /** The selected day with the day before and the day after it ("yyyy-MM-dd"), consecutive: nothing else is kept. */
  days: string[]
  /** The UTC bounds the entries are fetched with: a few days beyond the ones shown, and `from` reaches `LOOKBACK_DAYS` further back. */
  from: string
  to: string
}

export function useTimelineWindow(selectedDate: string): TimelineWindow {
  const zone = useShopTimeZone()

  return useMemo(() => {
    const date = DateTime.fromISO(selectedDate, { zone: 'utc' })
    const days = Array.from({ length: BUFFER_DAYS * 2 + 1 }, (_, index) =>
      date.plus({ days: index - BUFFER_DAYS }).toISODate()!,
    )
    const fetchFrom = date.minus({ days: BUFFER_DAYS + FETCH_BUFFER_DAYS }).toISODate()!
    const fetchTo = date.plus({ days: BUFFER_DAYS + FETCH_BUFFER_DAYS }).toISODate()!

    return {
      days,
      from: localDateAndMinutesToUtcIso(fetchFrom, -LOOKBACK_DAYS * MINUTES_PER_DAY, zone),
      to: localDateAndMinutesToUtcIso(fetchTo, MINUTES_PER_DAY, zone),
    }
  }, [selectedDate, zone])
}
