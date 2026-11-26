import { useMemo } from 'react'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import { planEntries, type EntryPlan } from './entrySegments'
import type { CalendarEntry } from './types'
import type { RowSchedules } from './workingHours'

/**
 * Where each entry is drawn, counting its duration through working hours: the location's, or, when `rowSchedules` is
 * given (the technicians), those of the entry's own row (the location's for a row it doesn't list).
 */
export function useEntryPlans(entries: CalendarEntry[], rowSchedules?: RowSchedules): Map<string, EntryPlan> {
  const zone = useShopTimeZone()
  const { data: settings } = useAppointmentSettingsQuery()

  return useMemo(
    () =>
      planEntries(
        entries,
        rowSchedules ? (entry) => rowSchedules.get(entry.rowId) ?? settings?.schedule : settings?.schedule,
        zone,
      ),
    [entries, rowSchedules, settings?.schedule, zone],
  )
}
