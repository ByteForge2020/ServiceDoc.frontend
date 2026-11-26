import { apiClient } from './apiClient'
import type { DaySchedule } from './appointmentSettingsApi'

const BASE_PATH = '/api/v1/general/employeeschedules'

/**
 * An employee's working hours. `schedule` is what counts for them (their own days, or the location's when
 * `useShopSchedule` is on, as if they were the employee's); `ownSchedule` is the days saved for the employee themselves
 * (null while they never had any), kept while the switch is on so turning it off again brings them back.
 */
export interface EmployeeSchedule {
  userId: string
  useShopSchedule: boolean
  schedule: DaySchedule[]
  ownSchedule: DaySchedule[] | null
}

/** What is saved: with `useShopSchedule` on the days are ignored (the saved own days stay as they are). */
export interface EmployeeScheduleInput {
  useShopSchedule: boolean
  schedule: DaySchedule[]
}

export const employeeSchedulesApi = {
  /** Every employee of the location: what the calendars draw each technician's row from. */
  getAll() {
    return apiClient.get<EmployeeSchedule[]>(BASE_PATH).then((res) => res.data)
  },

  get(userId: string) {
    return apiClient.get<EmployeeSchedule>(`${BASE_PATH}/${userId}`).then((res) => res.data)
  },

  update(userId: string, input: EmployeeScheduleInput) {
    return apiClient.put<EmployeeSchedule>(`${BASE_PATH}/${userId}`, input).then((res) => res.data)
  },
}
