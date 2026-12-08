import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../app/toasters/useToasters'
import { utcIsoToMinutesOfDay } from '../../../utils/timeGrid'
import { SlotFormModal, type SlotFormValues } from '../../jobs/components/SlotFormModal'
import { appointmentParent } from '../../jobs/slotParent'
import { slotErrorMessage } from '../../jobs/slotErrorMessage'
import { useLinkedServiceBayField, useTechnicianField } from '../../jobs/useResourceField'
import { useUpdateAppointmentJobMutation } from '../queries'
import type { AppointmentJob } from '../types'

interface EditAppointmentJobModalProps {
  open: boolean
  job: AppointmentJob
  onUpdated?: () => void
  onClose: () => void
}

export function EditAppointmentJobModal({ open, job, onUpdated, onClose }: EditAppointmentJobModalProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const zone = useShopTimeZone()
  const updateMutation = useUpdateAppointmentJobMutation(job.id)
  const technicianField = useTechnicianField()
  const serviceBayField = useLinkedServiceBayField()

  function handleSave({ parent, resourceId, scheduledTime, scheduledDurationMinutes, descriptions, linkedIds, isOvertime }: SlotFormValues) {
    updateMutation.mutate(
      {
        appointmentId: parent.id,
        assignedUserId: resourceId,
        scheduledTime,
        scheduledDurationMinutes,
        descriptions: descriptions.map(({ id, sourceId, name }) => ({ id, estimateMasterListId: sourceId, name })),
        // Null takes the linked booking off, so the bay the form shows is always sent.
        serviceBayId: linkedIds[0] ?? null,
        isOvertime,
      },
      {
        onSuccess: () => {
          toasters.success(t('appointmentSlots.jobs.updateSuccess'))
          onClose()
          onUpdated?.()
        },
        onError: (error) => {
          toasters.error(slotErrorMessage(error, t('appointmentSlots.jobs.updateError')))
        },
      },
    )
  }

  return (
    <SlotFormModal
      existing
      open={open}
      title={t('appointmentSlots.jobs.editTitle')}
      initialParent={appointmentParent({ id: job.appointmentId, number: job.appointmentNumber })}
      onlyParentKind="appointment"
      resource={technicianField}
      initialResourceId={job.assignedUserId}
      linked={serviceBayField}
      allowOvertime
      initialIsOvertime={job.isOvertime}
      initialLinkedIds={job.serviceBayId ? [job.serviceBayId] : undefined}
      initialDescriptions={job.descriptions.map(({ id, estimateMasterListId, name }) => ({
        id,
        sourceId: estimateMasterListId,
        name,
      }))}
      initialDateIso={DateTime.fromISO(job.scheduledTime, { zone: 'utc' }).setZone(zone).toISODate()!}
      initialMinutes={utcIsoToMinutesOfDay(job.scheduledTime, zone)}
      initialDurationMinutes={job.scheduledDurationMinutes}
      isSaving={updateMutation.isPending}
      onClose={onClose}
      onSave={handleSave}
    />
  )
}
