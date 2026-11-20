import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../app/toasters/useToasters'
import { utcIsoToMinutesOfDay } from '../../../utils/timeGrid'
import { SlotFormModal, type SlotFormValues } from '../../jobs/components/SlotFormModal'
import { appointmentParent } from '../../jobs/slotParent'
import { slotErrorMessage } from '../../jobs/slotErrorMessage'
import { useLinkedTechniciansField, useServiceBayField } from '../../jobs/useResourceField'
import { useUpdateAppointmentServiceBayBookingMutation } from '../queries'
import type { AppointmentServiceBayBooking } from '../types'

interface EditAppointmentServiceBayBookingModalProps {
  open: boolean
  booking: AppointmentServiceBayBooking
  onUpdated?: () => void
  onClose: () => void
}

export function EditAppointmentServiceBayBookingModal({
  open,
  booking,
  onUpdated,
  onClose,
}: EditAppointmentServiceBayBookingModalProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const zone = useShopTimeZone()
  const updateMutation = useUpdateAppointmentServiceBayBookingMutation(booking.id)
  const serviceBayField = useServiceBayField()
  const techniciansField = useLinkedTechniciansField()

  function handleSave({ parent, resourceId, scheduledTime, scheduledDurationMinutes, descriptions, linkedIds }: SlotFormValues) {
    updateMutation.mutate(
      {
        appointmentId: parent.id,
        serviceBayId: resourceId,
        scheduledTime,
        scheduledDurationMinutes,
        descriptions: descriptions.map(({ id, sourceId, name }) => ({ id, estimateMasterListId: sourceId, name })),
        // The whole set of linked employees: the ones left out lose their job.
        technicianIds: linkedIds,
      },
      {
        onSuccess: () => {
          toasters.success(t('appointmentSlots.bookings.updateSuccess'))
          onClose()
          onUpdated?.()
        },
        onError: (error) => {
          toasters.error(slotErrorMessage(error, t('appointmentSlots.bookings.updateError')))
        },
      },
    )
  }

  return (
    <SlotFormModal
      open={open}
      title={t('appointmentSlots.bookings.editTitle')}
      initialParent={appointmentParent({ id: booking.appointmentId, number: booking.appointmentNumber })}
      onlyParentKind="appointment"
      resource={serviceBayField}
      initialResourceId={booking.serviceBayId}
      linked={techniciansField}
      initialLinkedIds={booking.technicianIds}
      initialDescriptions={booking.descriptions.map(({ id, estimateMasterListId, name }) => ({
        id,
        sourceId: estimateMasterListId,
        name,
      }))}
      initialDateIso={DateTime.fromISO(booking.scheduledTime, { zone: 'utc' }).setZone(zone).toISODate()!}
      initialMinutes={utcIsoToMinutesOfDay(booking.scheduledTime, zone)}
      initialDurationMinutes={booking.scheduledDurationMinutes}
      isSaving={updateMutation.isPending}
      onClose={onClose}
      onSave={handleSave}
    />
  )
}
