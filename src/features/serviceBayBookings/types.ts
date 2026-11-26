import type { CalendarEntry, JobDescription, JobDescriptionPayload } from '../jobs/types'

export interface ServiceBayBooking {
  id: string
  orderId: string
  orderNumber: string
  serviceBayId: string
  serviceBayName: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: JobDescription[]
  /** The employees whose jobs are linked to this booking (they were saved together). */
  technicianIds: string[]
  /** Counted straight through, without the closed time: the booking follows the overtime jobs of its slot. */
  isOvertime: boolean
  /** Until when the booking holds the bay: the later of its own end and the end of each employee's job in its slot (UTC). */
  occupiedUntil?: string
  createdAt: string
}

export interface CreateServiceBayBookingPayload {
  orderId: string
  serviceBayId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: JobDescriptionPayload[]
  /** Gives each of these employees a job for the same time too. */
  technicianIds?: string[]
}

export interface UpdateServiceBayBookingPayload {
  orderId: string
  serviceBayId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: JobDescriptionPayload[]
  /** The employees of the linked jobs: those left out lose their job, new ones get one. */
  technicianIds?: string[]
}

export interface RescheduleServiceBayBookingPayload {
  serviceBayId: string
  scheduledTime: string
  /** Moves the rest of the slot (the linked bay booking and employees' jobs) by the same shift. */
  moveLinked?: boolean
}

export function bookingToCalendarEntry(booking: ServiceBayBooking): CalendarEntry {
  return {
    id: booking.id,
    kind: 'order',
    parentId: booking.orderId,
    parentNumber: booking.orderNumber,
    rowId: booking.serviceBayId,
    rowName: booking.serviceBayName,
    scheduledTime: booking.scheduledTime,
    scheduledDurationMinutes: booking.scheduledDurationMinutes,
    descriptions: booking.descriptions,
    hasLinked: booking.technicianIds.length > 0,
    isOvertime: booking.isOvertime,
    followsOvertime: booking.isOvertime,
    occupiedUntil: booking.occupiedUntil,
  }
}
