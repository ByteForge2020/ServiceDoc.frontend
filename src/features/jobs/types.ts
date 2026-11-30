import type { AppointmentSummary } from '../appointments/types'
import type { WorkOrderSummary } from '../workOrders/types'

/**
 * How a calendar (technicians or service bays) behaves: `free` is the Jobs screen (everything can be edited and
 * dragged); `addToOrder` / `addToAppointment` are the calendar opened from a work order / an appointment to schedule
 * something for it (the order or appointment is fixed, every existing entry is locked); `editEntry` is the calendar
 * opened to edit one entry (it stays editable, every other entry is locked).
 */
export type CalendarMode =
  | { kind: 'free' }
  | { kind: 'addToOrder'; order: WorkOrderSummary }
  | { kind: 'addToAppointment'; appointment: AppointmentSummary }
  | { kind: 'editEntry'; entryId: string }

export const FREE_MODE: CalendarMode = { kind: 'free' }

/** How much time the calendar spans: one day (rows are resources, the time runs along it) or a whole week. */
export type CalendarView = 'day' | 'week'

/** The calendar's tabs: employee time, or service bays. */
export type CalendarTabKey = 'technicians' | 'serviceBays'

/** What every calendar tab (technicians, service bays) takes. */
export interface CalendarTabProps {
  /** The day shown; in the week view, any day of the week shown. */
  selectedDate: string
  /** Only the Jobs screen can show a week; calendars opened for a work order or an appointment are always one day. */
  view?: CalendarView
  /** The week view: called when a dragged entry rests at a screen edge, moves the week back (-1) or forward (1). */
  onShiftDate: (direction: -1 | 1) => void
  /** The day view scrolls through the days: the day that is in view becomes the selected one (and the other way round). */
  onSelectedDateChange?: (dateIso: string) => void
  /** Where the filter (which technicians / bays to show) is drawn: in the calendar's top bar. None: no filter. */
  filterSlot?: HTMLElement | null
  mode?: CalendarMode
  /** Height the grid may grow to before it scrolls; defaults to a full page. */
  maxHeight?: string
  onCreated?: () => void
  onUpdated?: () => void
  onDeleted?: () => void
  /** In `editEntry` mode: the entry to edit can't be shown (deleted, or its row is gone). */
  onFocusMissing?: () => void
}

/** A row of a calendar grid: a technician, or a service bay. */
export interface CalendarRow {
  id: string
  name: string
}

/** Whose time an entry reserves: a work order's, or an appointment's (which is only planned until it is converted). */
export type CalendarEntryKind = 'order' | 'appointment'

/**
 * What the calendar draws: a job or an appointment's job (row = its technician), or a service bay booking or an
 * appointment's booking (row = its bay). `parent` is the work order or appointment the entry belongs to.
 */
export interface CalendarEntry {
  id: string
  kind: CalendarEntryKind
  parentId: string
  /** The work order's or appointment's number. */
  parentNumber: string
  rowId: string
  /** The technician's or the service bay's name. */
  rowName: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: { id: string; name: string }[]
  /** It is in a slot together with a bay booking (for a job) or with employees' jobs (for a booking): deleting can take them along. */
  hasLinked: boolean
  /** Counted straight through, without the closed time: a technician's job set with the "overtime" checkbox, or a bay booking following one. */
  isOvertime: boolean
  /** A bay booking counted that way only because the overtime jobs of its slot pull it along (it has no checkbox of its own). */
  followsOvertime?: boolean
  /** A bay booking holds the bay until the last employee of its slot is done: UTC, later than its own end when someone finishes after it. */
  occupiedUntil?: string
  /** A job's slot-mates: the other employees who have a job in the same slot, whose jobs go with the slot when it is deleted. */
  otherTechnicianNames?: string[]
  /** A job's slot-mate bay: its name, shown when the slot is offered for deletion. */
  linkedBayName?: string
}

export interface JobDescription {
  id: string
  /** Set when the description was picked from the order's services, null for a custom text. Informational only. */
  estimateItemId: string | null
  name: string
}

/** What is sent for one description; the server fills in the id and, for a service, its current name. */
export interface JobDescriptionPayload {
  id: string | null
  estimateItemId: string | null
  name: string
}

export interface Job {
  id: string
  orderId: string
  orderNumber: string
  assignedUserId: string
  assignedUserName: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: JobDescription[]
  /** The bay of the service bay booking this job is linked to (they were saved together); null when it has none. */
  serviceBayId: string | null
  createdAt: string
  /** Counted straight through, without the closed time: the whole slot is overtime or none of it is. */
  isOvertime: boolean
  /** The other employees who have a job in the same slot: deleting the slot takes their jobs along. */
  otherTechnicianNames?: string[]
  /** The name of the bay booked in the same slot. */
  serviceBayName?: string
}

export function jobToCalendarEntry(job: Job): CalendarEntry {
  return {
    id: job.id,
    kind: 'order',
    parentId: job.orderId,
    parentNumber: job.orderNumber,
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

export interface CreateJobPayload {
  orderId: string
  assignedUserId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: JobDescriptionPayload[]
  /** Books this bay for the same time too; null or absent books nothing. */
  serviceBayId?: string | null
  /** Counts the job straight through, without the closed time; applies to every job of its slot. */
  isOvertime?: boolean
}

export interface RescheduleJobPayload {
  assignedUserId: string
  scheduledTime: string
  /** Moves the rest of the slot (the linked bay booking and employees' jobs) by the same shift. */
  moveLinked?: boolean
  /** Set when the user chose to make the job overtime (or not) while moving it; absent leaves it as it is. */
  isOvertime?: boolean
}

export interface UpdateJobPayload {
  orderId: string
  assignedUserId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: JobDescriptionPayload[]
  /** The bay of the linked booking: null removes the booking the job is linked to. */
  serviceBayId?: string | null
  /** Counts the job straight through, without the closed time; applies to every job of its slot. */
  isOvertime?: boolean
}

/** What deleting a job or a service bay booking asks for: `withLinked` also deletes the rest of its slot. */
export interface DeleteSlotVariables {
  id: string
  withLinked?: boolean
}
