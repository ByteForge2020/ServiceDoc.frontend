import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../api/errorMessage'
import { useConfirm } from '../../app/confirm/useConfirm'
import { useShopSettingsQuery } from '../../app/shop/queries'
import { useToasters } from '../../app/toasters/useToasters'
import { useReopenWorkOrderMutation } from './queries'
import type { WorkOrder } from './types'

/**
 * "Return to work" for a closed order, with its confirmation. An open order follows the shop's current tax rate, so the
 * user is told before it happens when that rate differs from the one the order was closed with.
 */
export function useReopenWorkOrder() {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const toasters = useToasters()
  const { data: shopSettings, refetch: refetchShopSettings } = useShopSettingsQuery()
  const { mutate, isPending } = useReopenWorkOrderMutation()

  // Stable between renders: the board hands it to memoised cards that must not be rebuilt on every pointer move.
  const reopen = useCallback(async (workOrder: WorkOrder): Promise<void> => {
    // Read afresh: this is the rate the order takes, and someone may have changed it since the page loaded.
    const fresh = (await refetchShopSettings()).data ?? shopSettings
    const shopRate = fresh?.priceIncludesTax ? (fresh.taxPercent ?? null) : null
    const formatRate = (rate: number | null) => (rate === null ? t('workOrderForm.reopenNoTax') : `${rate}%`)
    const lines = [t('workOrderForm.reopenConfirmMessage')]

    if (fresh && shopRate !== workOrder.taxPercent) {
      lines.push(t('workOrderForm.reopenTaxChange', { from: formatRate(workOrder.taxPercent), to: formatRate(shopRate) }))
    }

    const confirmed = await confirm({
      title: t('workOrderForm.reopenConfirmTitle'),
      message: lines.join('\n\n'),
      confirmLabel: t('workOrderForm.reopenOrder'),
    })

    if (!confirmed) {
      return
    }

    mutate(workOrder.id, {
      onSuccess: (reopened) => toasters.success(t('workOrderForm.reopenSuccess', { phase: reopened.phaseName })),
      onError: (error) => toasters.error(extractErrorMessage(error, t('workOrderForm.reopenError'))),
    })
  }, [confirm, mutate, refetchShopSettings, shopSettings, t, toasters])

  return { reopen, isReopening: isPending }
}
