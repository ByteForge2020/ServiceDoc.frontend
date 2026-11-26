import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useConfirm, useConfirmChoice } from '../../app/confirm/useConfirm'

interface SlotDeleteRequest {
  /** What is being deleted: an employee's job, or a service bay booking. */
  kind: 'job' | 'booking'
  /** It is in a slot with the other side (a job with a bay booking, a booking with employees' jobs). */
  hasLinked: boolean
  /** For a job: the other employees who have a job in its slot; they are named when the whole slot is offered for deletion. */
  otherTechnicianNames?: string[]
  /** For a job: the bay booked in its slot. */
  serviceBayName?: string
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
    async ({
      kind,
      hasLinked,
      otherTechnicianNames = [],
      serviceBayName,
      message,
      confirmLabel,
    }: SlotDeleteRequest): Promise<SlotDeleteChoice> => {
      if (!hasLinked) {
        return (await confirm({ message, confirmLabel, destructive: true })) ? { withLinked: false } : null
      }

      // Deleting the slot also takes the bay booking and the jobs of the other employees: list them, so it is clear what "all" is.
      const withOthers = kind === 'job' && otherTechnicianNames.length > 0
      const linkedList = [
        serviceBayName ? t('slotDelete.linkedBooking', { name: serviceBayName }) : t('slotDelete.linkedBookingPlain'),
        ...otherTechnicianNames.map((name) => t('slotDelete.linkedJob', { name })),
      ]
        .map((line, index) => `${index + 1}) ${line}`)
        .join('\n')

      const choice = await choose({
        title: t('slotDelete.title'),
        message: withOthers
          ? `${t('slotDelete.jobWithOthersMessage')}\n${linkedList}`
          : t(kind === 'job' ? 'slotDelete.jobMessage' : 'slotDelete.bookingMessage'),
        confirmLabel: t(kind === 'job' ? 'slotDelete.onlyJob' : 'slotDelete.onlyBooking'),
        alternativeLabel: withOthers
          ? t('slotDelete.deleteAll')
          : t(kind === 'job' ? 'slotDelete.jobAndBooking' : 'slotDelete.bookingAndJobs'),
        destructive: true,
      })

      return choice === 'cancel' ? null : { withLinked: choice === 'alternative' }
    },
    [t, confirm, choose],
  )
}
