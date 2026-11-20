import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../app/toasters/useToasters'
import { SlotFormModal, type SlotFormValues } from '../../jobs/components/SlotFormModal'
import { orderParent } from '../../jobs/slotParent'
import { slotErrorMessage } from '../../jobs/slotErrorMessage'
import { useLinkedTechniciansField, useServiceBayField } from '../../jobs/useResourceField'
import { utcIsoToMinutesOfDay } from '../../../utils/timeGrid'
import { useUpdateServiceBayBookingMutation } from '../queries'
import type { ServiceBayBooking } from '../types'

interface EditServiceBayBookingModalProps {
  open: boolean
  booking: ServiceBayBooking
  onUpdated?: () => void
  onClose: () => void
}

export function EditServiceBayBookingModal({ open, booking, onUpdated, onClose }: EditServiceBayBookingModalProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const zone = useShopTimeZone()
  const updateMutation = useUpdateServiceBayBookingMutation(booking.id)
  const serviceBayField = useServiceBayField()
  const techniciansField = useLinkedTechniciansField()

  function handleSave({ parent, resourceId, scheduledTime, scheduledDurationMinutes, descriptions, linkedIds }: SlotFormValues) {
    updateMutation.mutate(
      {
        orderId: parent.id,
        serviceBayId: resourceId,
        scheduledTime,
        scheduledDurationMinutes,
        descriptions: descriptions.map(({ id, sourceId, name }) => ({ id, estimateItemId: sourceId, name })),
        // The whole set of linked employees: the ones left out lose their job.
        technicianIds: linkedIds,
      },
      {
        onSuccess: () => {
          toasters.success(t('serviceBayBookings.editModal.updateSuccess'))
          onClose()
          onUpdated?.()
        },
        onError: (error) => {
          toasters.error(slotErrorMessage(error, t('serviceBayBookings.editModal.updateError')))
        },
      },
    )
  }

  return (
    <SlotFormModal
      open={open}
      title={t('serviceBayBookings.editModal.title')}
      initialParent={orderParent({ id: booking.orderId, orderNumber: booking.orderNumber })}
      onlyParentKind="order"
      resource={serviceBayField}
      initialResourceId={booking.serviceBayId}
      linked={techniciansField}
      initialLinkedIds={booking.technicianIds}
      initialDescriptions={booking.descriptions.map(({ id, estimateItemId, name }) => ({
        id,
        sourceId: estimateItemId,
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
