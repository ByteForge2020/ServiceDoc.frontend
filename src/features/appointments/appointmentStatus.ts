import type { AppointmentStatus } from './types'

/** The statuses in the order they are offered: from "not yet known" to how the visit ended. */
export const APPOINTMENT_STATUSES: AppointmentStatus[] = ['Unconfirmed', 'Confirmed', 'Arrived', 'DidNotArrive']

/** A key of the theme palette: grey, blue, green, red. It colours the status chip and the bar on the calendar card. */
export type AppointmentStatusColor = 'neutral' | 'confirmed' | 'success' | 'error'

export const APPOINTMENT_STATUS_COLOR: Record<AppointmentStatus, AppointmentStatusColor> = {
  Unconfirmed: 'neutral',
  Confirmed: 'confirmed',
  Arrived: 'success',
  DidNotArrive: 'error',
}

export const APPOINTMENT_STATUS_LABEL_KEY: Record<AppointmentStatus, string> = {
  Unconfirmed: 'appointmentsPage.status.unconfirmed',
  Confirmed: 'appointmentsPage.status.confirmed',
  Arrived: 'appointmentsPage.status.arrived',
  DidNotArrive: 'appointmentsPage.status.didNotArrive',
}
