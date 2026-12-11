import { useState } from 'react'
import { AxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useToasters } from '../../../app/toasters/useToasters'
import { useCreateWorkOrderMutation } from '../queries'
import { OrderNumberDialog } from './OrderNumberDialog'

interface NewWorkOrderDialogProps {
  onClose: () => void
}

/**
 * Asks for the order number when the shop's automatic numbering is off, before the order screen opens. Creating it saves an
 * empty order with that number and opens it as a saved order ("Work order details № ...").
 */
export function NewWorkOrderDialog({ onClose }: NewWorkOrderDialogProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toasters = useToasters()
  const mutation = useCreateWorkOrderMutation()
  const [inUse, setInUse] = useState(false)

  function handleConfirm(orderNumber: string) {
    mutation.mutate(
      {
        orderNumber,
        phaseId: null,
        notes: null,
        customer: null,
        vehicle: null,
        estimateItems: [],
        spareParts: [],
        mileage: null,
        promisedAt: null,
        responsibleUserId: null,
      },
      {
        onSuccess: (workOrder) => {
          toasters.success(t('workOrderForm.createSuccess', { number: workOrder.orderNumber }))
          onClose()
          navigate(`/orders/${workOrder.id}`)
        },
        onError: (error) => {
          if (error instanceof AxiosError && error.response?.status === 409) {
            setInUse(true)
            return
          }

          toasters.error(extractErrorMessage(error, t('workOrderForm.createError')))
        },
      },
    )
  }

  return (
    <OrderNumberDialog
      title={t('newWorkOrderDialog.title')}
      confirmLabel={t('newWorkOrderDialog.create')}
      pending={mutation.isPending}
      numberInUse={inUse}
      onNumberChange={() => setInUse(false)}
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  )
}
