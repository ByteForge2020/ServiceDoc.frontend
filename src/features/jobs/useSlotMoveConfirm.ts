import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../api/errorMessage'
import { slotsApi, type SlotEntryKind } from '../../api/slotsApi'
import { useConfirm } from '../../app/confirm/useConfirm'
import { useToasters } from '../../app/toasters/useToasters'
import type { CalendarEntry } from './types'

/** Whether to go on with the move, and whether the linked slots go with it. */
export interface SlotMoveDecision {
  proceed: boolean
  moveLinked: boolean
}

/**
 * Asks before a job or a service bay booking is dragged to another place when it is in a slot with others: the bay
 * booking and the employees' jobs move by the same shift, and the window lists them with OK / Cancel. An entry that
 * stands alone moves at once, without asking.
 */
export function useSlotMoveConfirm(kind: 'job' | 'booking') {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const toasters = useToasters()

  return useCallback(
    async (entry: CalendarEntry): Promise<SlotMoveDecision> => {
      if (!entry.hasLinked) {
        return { proceed: true, moveLinked: false }
      }

      const entryKind: SlotEntryKind = entry.kind === 'appointment' ? `appointment-${kind}` : kind

      let members
      try {
        members = await slotsApi.getMembers(entryKind, entry.id)
      } catch (error) {
        toasters.error(extractErrorMessage(error))
        return { proceed: false, moveLinked: false }
      }

      if (members.length === 0) {
        return { proceed: true, moveLinked: false }
      }

      const lines = members.map((member) => `• ${t(member.kind === 'booking' ? 'slotMove.booking' : 'slotMove.job', { name: member.name })}`)

      const confirmed = await confirm({
        title: t('slotMove.title'),
        message: [t('slotMove.message'), ...lines].join('\n'),
        confirmLabel: t('slotMove.confirm'),
      })

      return { proceed: confirmed, moveLinked: confirmed }
    },
    [kind, t, confirm, toasters],
  )
}
