import type { CalendarEntry } from '../jobs/types'

export interface AppointmentSlotDescription {
  id: string
  /** Set when the description stands for one of the appointment's reasons, null for a custom text. Informational only. */
  estimateMasterListId: string | null
  name: string
}

/** What is sent for one description; the server fills in the id and, for a reason, its current name. */
export interface AppointmentSlotDescriptionPayload {
  id: string | null
  estimateMasterListId: string | null
  name: string
}

export interface AppointmentJob {
  id: string
  appointmentId: string
  appointmentNumber: string
  assignedUserId: string
  assignedUserName: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: AppointmentSlotDescription[]
  /** The bay of the booking this job is linked to (they were saved together); null when it has none. */
  serviceBayId: string | null
  createdAt: string
  /** Counted straight through, without the closed time: the whole slot is overtime or none of it is. */
  isOvertime: boolean
  /** The other employees who have a job in the same slot: deleting the slot takes their jobs along. */
  otherTechnicianNames?: string[]
  /** The name of the bay booked in the same slot. */
  serviceBayName?: string
}

export interface CreateAppointmentJobPayload {
  appointmentId: string
  assignedUserId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: AppointmentSlotDescriptionPayload[]
  /** Books this bay for the same time too; null or absent books nothing. */
  serviceBayId?: string | null
  /** Counts the job straight through, without the closed time; applies to every job of its slot. */
  isOvertime?: boolean
}

export interface UpdateAppointmentJobPayload {
  appointmentId: string
  assignedUserId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: AppointmentSlotDescriptionPayload[]
  /** The bay of the linked booking: null removes the booking the job is linked to. */
  serviceBayId?: string | null
  /** Counts the job straight through, without the closed time; applies to every job of its slot. */
  isOvertime?: boolean
}

export interface RescheduleAppointmentJobPayload {
  assignedUserId: string
  scheduledTime: string
  /** Moves the rest of the slot (the linked bay booking and employees' jobs) by the same shift. */
  moveLinked?: boolean
  /** Set when the user chose to make the job overtime (or not) while moving it; absent leaves it as it is. */
  isOvertime?: boolean
}

export interface AppointmentServiceBayBooking {
  id: string
  appointmentId: string
  appointmentNumber: string
  serviceBayId: string
  serviceBayName: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: AppointmentSlotDescription[]
  /** The employees whose jobs are linked to this booking (they were saved together). */
  technicianIds: string[]
  /** Counted straight through, without the closed time: the booking follows the overtime jobs of its slot. */
  isOvertime: boolean
  /** Until when the booking holds the bay: the later of its own end and the end of each employee's job in its slot (UTC). */
  occupiedUntil?: string
  createdAt: string
}

export interface CreateAppointmentServiceBayBookingPayload {
  appointmentId: string
  serviceBayId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: AppointmentSlotDescriptionPayload[]
  /** Gives each of these employees a job for the same time too. */
  technicianIds?: string[]
}

export interface UpdateAppointmentServiceBayBookingPayload {
  appointmentId: string
  serviceBayId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: AppointmentSlotDescriptionPayload[]
  /** The employees of the linked jobs: those left out lose their job, new ones get one. */
  technicianIds?: string[]
}

export interface RescheduleAppointmentServiceBayBookingPayload {
  serviceBayId: string
  scheduledTime: string
  /** Moves the rest of the slot (the linked bay booking and employees' jobs) by the same shift. */
  moveLinked?: boolean
}

export function appointmentJobToCalendarEntry(job: AppointmentJob): CalendarEntry {
  return {
    id: job.id,
    kind: 'appointment',
    parentId: job.appointmentId,
    parentNumber: job.appointmentNumber,
    rowId: job.assignedUserId,
    rowName: job.assignedUserName,
    scheduledTime: job.scheduledTime,
    scheduledDurationMinutes: job.scheduledDurationMinutes,
    descriptions: job.descriptions,
    hasLinked: job.serviceBayId !== null,
    isOvertime: job.isOvertime,
    otherTechnicianNames: job.otherTechnicianNames,
    linkedBayName: job.serviceBayName,
  }
}

export function appointmentBookingToCalendarEntry(booking: AppointmentServiceBayBooking): CalendarEntry {
  return {
    id: booking.id,
    kind: 'appointment',
    parentId: booking.appointmentId,
    parentNumber: booking.appointmentNumber,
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
