import { AxiosError } from 'axios'
import { extractErrorMessage } from '../../api/errorMessage'
import i18n from '../../i18n'

// What the server answers (as the bare body of a 409) when the time can't be given: see `TechnicianAvailability` and
// `ServiceBayAvailability`. The employee's name follows a colon when it is known.
const TECHNICIAN_BUSY = /^Technician is already busy at this time(?::\s*(.+))?$/s
const BAY_BUSY = /^Service bay is already booked at this time/
// `WorkOrderClosing.ClosedMessage` and the `ParentLockedMessage` of `OrderSlotGroups` / `AppointmentSlotGroups`.
const ORDER_CLOSED = /^Work order is closed/
const PARENT_LOCKED_ORDER = /^A job or booking linked to others can't be moved to another order/
const PARENT_LOCKED_APPOINTMENT = /^A job or booking linked to others can't be moved to another appointment/

/**
 * One message for every save of a job or a service bay booking (add, edit, drag and drop): a 409 is turned into
 * "this employee / this bay is busy" in the user's language, anything else is left to the generic mapper.
 */
export function slotErrorMessage(error: unknown, fallback: string): string {
  // A busy employee or bay is a 409; a 400 with the same text is handled too, so the message is never shown in English.
  if (error instanceof AxiosError && (error.response?.status === 409 || error.response?.status === 400)) {
    const body = typeof error.response.data === 'string' ? error.response.data.trim() : ''
    const technician = TECHNICIAN_BUSY.exec(body)

    if (technician) {
      const name = technician[1]?.trim()
      return name ? i18n.t('slotErrors.technicianBusyNamed', { name }) : i18n.t('slotErrors.technicianBusy')
    }

    if (BAY_BUSY.test(body)) {
      return i18n.t('slotErrors.serviceBayBusy')
    }

    if (ORDER_CLOSED.test(body)) {
      return i18n.t('slotErrors.orderClosed')
    }

    if (PARENT_LOCKED_ORDER.test(body)) {
      return i18n.t('slotErrors.parentLockedOrder')
    }

    if (PARENT_LOCKED_APPOINTMENT.test(body)) {
      return i18n.t('slotErrors.parentLockedAppointment')
    }
  }

  return extractErrorMessage(error, fallback)
}
