import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../app/toasters/useToasters'
import { useUpdateJobMutation } from '../queries'
import { orderParent } from '../slotParent'
import { slotErrorMessage } from '../slotErrorMessage'
import { useLinkedServiceBayField, useTechnicianField } from '../useResourceField'
import { utcIsoToMinutesOfDay } from '../../../utils/timeGrid'
import type { Job } from '../types'
import { SlotFormModal, type SlotFormValues } from './SlotFormModal'

interface EditJobModalProps {
  open: boolean
  job: Job
  onUpdated?: () => void
  onClose: () => void
}

export function EditJobModal({ open, job, onUpdated, onClose }: EditJobModalProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const zone = useShopTimeZone()
  const updateJobMutation = useUpdateJobMutation(job.id)
  const technicianField = useTechnicianField()
  const serviceBayField = useLinkedServiceBayField()

  function handleSave({ parent, resourceId, scheduledTime, scheduledDurationMinutes, descriptions, linkedIds, isOvertime }: SlotFormValues) {
    updateJobMutation.mutate(
      {
        orderId: parent.id,
        assignedUserId: resourceId,
        scheduledTime,
        scheduledDurationMinutes,
        descriptions: descriptions.map(({ id, sourceId, name }) => ({ id, estimateItemId: sourceId, name })),
        // Null takes the linked booking off, so the bay the form shows is always sent.
        serviceBayId: linkedIds[0] ?? null,
        isOvertime,
      },
      {
        onSuccess: () => {
          toasters.success(t('jobs.editJobModal.updateSuccess'))
          onClose()
          onUpdated?.()
        },
        onError: (error) => {
          toasters.error(slotErrorMessage(error, t('jobs.editJobModal.updateError')))
        },
      },
    )
  }

  return (
    <SlotFormModal
      existing
      open={open}
      title={t('jobs.editJobModal.title')}
      initialParent={orderParent({ id: job.orderId, orderNumber: job.orderNumber })}
      onlyParentKind="order"
      resource={technicianField}
      initialResourceId={job.assignedUserId}
      linked={serviceBayField}
      allowOvertime
      initialIsOvertime={job.isOvertime}
      initialLinkedIds={job.serviceBayId ? [job.serviceBayId] : undefined}
      initialDescriptions={job.descriptions.map(({ id, estimateItemId, name }) => ({ id, sourceId: estimateItemId, name }))}
      initialDateIso={DateTime.fromISO(job.scheduledTime, { zone: 'utc' }).setZone(zone).toISODate()!}
      initialMinutes={utcIsoToMinutesOfDay(job.scheduledTime, zone)}
      initialDurationMinutes={job.scheduledDurationMinutes}
      isSaving={updateJobMutation.isPending}
      onClose={onClose}
      onSave={handleSave}
    />
  )
}
