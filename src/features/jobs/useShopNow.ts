import { useEffect, useState } from 'react'
import { DateTime } from 'luxon'
import { useShopSettingsQuery } from '../../app/shop/queries'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'

const TICK_MS = 30_000

/** The current moment in the shop's time zone, refreshed twice a minute: it moves the "now" line of the calendars. */
export function useShopNow(): DateTime {
  const zone = useShopTimeZone()
  const [now, setNow] = useState(() => DateTime.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(DateTime.now()), TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  return now.setZone(zone)
}

/**
 * Whether what places "now" on the grid is known: the shop's time zone (until then it reads as UTC) and its working
 * hours (they set the stretch of the day drawn). Scrolling to the current time before that would aim at the wrong place.
 */
export function useNowPlacementReady(): boolean {
  const { isSuccess: isZoneReady } = useShopSettingsQuery()
  const { isSuccess: areHoursReady } = useAppointmentSettingsQuery()
  return isZoneReady && areHoursReady
}

/** The minutes since midnight of `now`, or null when `dateIso` isn't the day `now` is on. */
export function nowMinutesOnDay(now: DateTime, dateIso: string): number | null {
  return now.toISODate() === dateIso ? now.hour * 60 + now.minute : null
}
