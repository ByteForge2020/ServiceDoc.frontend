import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useConfirm, useConfirmChoice } from '../../app/confirm/useConfirm'

interface SlotDeleteRequest {
  /** What is being deleted: an employee's job, or a service bay booking. */
  kind: 'job' | 'booking'
  /** It is in a slot with the other side (a job with a bay booking, a booking with employees' jobs). */
  hasLinked: boolean
  /** What is asked when nothing is linked (the plain "are you sure"). */
  message: string
  /** The button that deletes just this one (also the plain confirm button). */
  confirmLabel: string
}

/** What the user chose: delete just this one, or its whole slot; null when they backed out. */
export type SlotDeleteChoice = { withLinked: boolean } | null

/**
 * Asks before deleting a job or a service bay booking. A plain one is a plain confirmation; one that is in a slot with
 * the other side asks whether to delete only it or the whole slot (the bay booking and the employees' jobs).
 */
export function useSlotDeleteConfirm() {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const choose = useConfirmChoice()

  return useCallback(
    async ({ kind, hasLinked, message, confirmLabel }: SlotDeleteRequest): Promise<SlotDeleteChoice> => {
      if (!hasLinked) {
        return (await confirm({ message, confirmLabel, destructive: true })) ? { withLinked: false } : null
      }

      const choice = await choose({
        title: t('slotDelete.title'),
        message: t(kind === 'job' ? 'slotDelete.jobMessage' : 'slotDelete.bookingMessage'),
        confirmLabel: t(kind === 'job' ? 'slotDelete.onlyJob' : 'slotDelete.onlyBooking'),
        alternativeLabel: t(kind === 'job' ? 'slotDelete.jobAndBooking' : 'slotDelete.bookingAndJobs'),
        destructive: true,
      })

      return choice === 'cancel' ? null : { withLinked: choice === 'alternative' }
    },
    [t, confirm, choose],
  )
}
