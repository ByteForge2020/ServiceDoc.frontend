import type { DaySchedule } from '../../../api/appointmentSettingsApi'
import type { EmployeeSchedule, EmployeeScheduleInput } from '../../../api/employeeSchedulesApi'
import { hasInvalidDay } from '../workSchedule'

/**
 * The «Расписание» tab of an employee's form. `days` are the employee's own editable days; null while they have none yet
 * (a new employee, or one who always worked by the location's hours): turning the switch off then starts from a copy of
 * the location's days.
 */
export interface EmployeeScheduleFormState {
  useShopSchedule: boolean
  days: DaySchedule[] | null
}

/** A new employee works by the location's hours until told otherwise. */
export const DEFAULT_EMPLOYEE_SCHEDULE: EmployeeScheduleFormState = { useShopSchedule: true, days: null }

export function scheduleToFormState(schedule: EmployeeSchedule): EmployeeScheduleFormState {
  return {
    useShopSchedule: schedule.useShopSchedule,
    // While the switch is off the effective days are the employee's own.
    days: schedule.ownSchedule ?? (schedule.useShopSchedule ? null : schedule.schedule),
  }
}

/** What the tab shows: the location's days while the switch is on, else the employee's own (a copy of the location's if none). */
export function shownScheduleDays(
  state: EmployeeScheduleFormState,
  shopSchedule: DaySchedule[] | undefined,
): DaySchedule[] | undefined {
  return state.useShopSchedule ? shopSchedule : (state.days ?? shopSchedule)
}

/** Only own days that are being edited can be wrong; the location's are not checked here. */
export function isEmployeeScheduleInvalid(state: EmployeeScheduleFormState): boolean {
  return !state.useShopSchedule && state.days !== null && hasInvalidDay(state.days)
}

/** What is saved: the switch always, the days only while it is off (the server ignores them otherwise). */
export function buildEmployeeScheduleInput(
  state: EmployeeScheduleFormState,
  shopSchedule: DaySchedule[] | undefined,
): EmployeeScheduleInput {
  return {
    useShopSchedule: state.useShopSchedule,
    schedule: state.useShopSchedule ? (shopSchedule ?? []) : (state.days ?? shopSchedule ?? []),
  }
}
