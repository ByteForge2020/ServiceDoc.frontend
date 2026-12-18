import { useState } from 'react'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useSlotDeleteConfirm } from '../../jobs/useSlotDeleteConfirm'
import { useToasters } from '../../../app/toasters/useToasters'
import {
  useDeleteAppointmentJobMutation,
  useDeleteAppointmentServiceBayBookingMutation,
} from '../../appointmentSlots/queries'
import { JobsCalendarDialog, type JobsCalendarDialogTarget } from '../../jobs/components/JobsCalendarDialog'
import { WorkOrderSchedule } from '../../workOrders/components/WorkOrderSchedule'
import type { Appointment, AppointmentSummary } from '../types'

interface AppointmentPlannedWorkProps {
  appointment: Appointment
}

/**
 * The employee time and service bays booked for an appointment, with the buttons to book more. Booking opens the
 * calendar for the appointment; when the appointment is converted, all of this becomes the work order's.
 */
export function AppointmentPlannedWork({ appointment }: AppointmentPlannedWorkProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const confirmSlotDelete = useSlotDeleteConfirm()
  const [calendarTarget, setCalendarTarget] = useState<JobsCalendarDialogTarget | null>(null)
  const deleteJobMutation = useDeleteAppointmentJobMutation()
  const deleteBookingMutation = useDeleteAppointmentServiceBayBookingMutation()

  const isConverted = !!appointment.convertedWorkOrderId
  const hasWork = appointment.jobs.length > 0 || appointment.serviceBayBookings.length > 0

  // A converted appointment's slots are the work order's now, so there is nothing to show or add here.
  if (isConverted && !hasWork) {
    return null
  }

  const summary: AppointmentSummary = {
    id: appointment.id,
    number: appointment.number,
    customerName: appointment.customerName,
    vehicleDescription: appointment.vehicleDescription,
    scheduledTime: appointment.scheduledTime,
    durationMinutes: appointment.durationMinutes,
    reasons: appointment.reasons,
  }

  async function handleDelete(
    isBooking: boolean,
    id: string,
    hasLinked: boolean,
    slotMates?: { otherTechnicianNames?: string[]; serviceBayName?: string },
  ) {
    const choice = await confirmSlotDelete({
      kind: isBooking ? 'booking' : 'job',
      hasLinked,
      otherTechnicianNames: slotMates?.otherTechnicianNames,
      serviceBayName: slotMates?.serviceBayName,
      message: t(isBooking ? 'appointmentSlots.bookings.deleteConfirmMessage' : 'appointmentSlots.jobs.deleteConfirmMessage', {
        number: appointment.number,
      }),
      confirmLabel: t(isBooking ? 'serviceBayBookings.delete' : 'jobs.jobCard.deleteJob'),
    })

    if (!choice) {
      return
    }

    const mutation = isBooking ? deleteBookingMutation : deleteJobMutation

    mutation.mutate({ id, withLinked: choice.withLinked }, {
      onSuccess: () => {
        toasters.success(t(isBooking ? 'serviceBayBookings.deleteSuccess' : 'jobs.jobCard.deleteSuccess'))
      },
      onError: (error) => {
        toasters.error(extractErrorMessage(error, t(isBooking ? 'serviceBayBookings.deleteError' : 'jobs.jobCard.deleteError')))
      },
    })
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="captionStrong" sx={{ color: 'text.secondary' }}>
        {t('appointmentsPage.details.plannedWork.title')}
      </Typography>

      <WorkOrderSchedule
        compact
        emptyText={isConverted ? undefined : t('appointmentsPage.details.plannedWork.empty')}
        jobs={appointment.jobs}
        bookings={appointment.serviceBayBookings}
        readOnly={isConverted}
        onAddJob={() => setCalendarTarget({ kind: 'addAppointmentJob', appointment: summary })}
        onAddBooking={() => setCalendarTarget({ kind: 'addAppointmentBooking', appointment: summary })}
        onEditJob={(job) => setCalendarTarget({ kind: 'editAppointmentJob', jobId: job.id, scheduledTime: job.scheduledTime })}
        onEditBooking={(booking) =>
          setCalendarTarget({ kind: 'editAppointmentBooking', bookingId: booking.id, scheduledTime: booking.scheduledTime })
        }
        onDeleteJob={(job) => handleDelete(false, job.id, job.hasLinked, job)}
        onDeleteBooking={(booking) => handleDelete(true, booking.id, booking.hasLinked)}
      />

      {calendarTarget && <JobsCalendarDialog target={calendarTarget} onClose={() => setCalendarTarget(null)} />}
    </Stack>
  )
}
