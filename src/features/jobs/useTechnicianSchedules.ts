import { useMemo } from 'react'
import { useEmployeeSchedulesQuery } from '../settings/teamMembers/scheduleQueries'
import type { RowSchedules } from './workingHours'

/**
 * The working hours of every employee by their id, as they count for the employee (their own days, or the location's
 * while they follow it). `undefined` while they load: the calendars then count by the location's hours.
 */
export function useTechnicianSchedules(): RowSchedules | undefined {
  const { data } = useEmployeeSchedulesQuery()

  return useMemo(() => (data ? new Map(data.map((employee) => [employee.userId, employee.schedule])) : undefined), [data])
}
