import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { extractErrorMessage } from '../../api/errorMessage'
import { useConfirm } from '../../app/confirm/useConfirm'
import { useShopSettingsQuery } from '../../app/shop/queries'
import { useIsPlateValid, usePlateMaskAvailable } from '../../app/shop/usePlateMask'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { useToasters } from '../../app/toasters/useToasters'
import { useUnsavedChangesGuard } from '../../app/unsavedChanges/useUnsavedChangesGuard'
import { isValidEmail } from '../../utils/email'
import { isCompletePhone } from '../../utils/phoneMask'
import { usePhasesQuery } from '../settings/phases/queries'
import { WorkOrderFormLayout } from './components/WorkOrderFormLayout'
import { useCreateWorkOrderMutation } from './queries'
import {
  EMPTY_CUSTOMER,
  EMPTY_PROMISED,
  EMPTY_VEHICLE,
  buildCustomerPayload,
  buildEstimateItemsPayload,
  buildSparePartsPayload,
  buildOrderMileage,
  buildPromisedAt,
  buildVehiclePayload,
  isPromisedIncomplete,
  isSparePartRowMissingName,
  type EstimateItemRow,
  type SparePartRow,
} from './workOrderForm'

const EMPTY_FORM = JSON.stringify({
  notes: '',
  phaseId: '',
  responsibleUserId: '',
  promised: EMPTY_PROMISED,
  customer: EMPTY_CUSTOMER,
  vehicle: EMPTY_VEHICLE,
  estimateItems: [],
  spareParts: [],
})

export function CreateWorkOrderPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toasters = useToasters()
  const confirm = useConfirm()
  const mutation = useCreateWorkOrderMutation()
  const { data: phases = [] } = usePhasesQuery()
  const closedPhaseId = phases.find((phase) => phase.systemType === 'Closed')?.id
  // The order takes the shop's discount type as it is when the order is created.
  const { data: shopSettings } = useShopSettingsQuery()
  const zone = useShopTimeZone()

  // The number is never typed on this screen: with automatic numbering the server assigns it on save, without it the number
  // is asked for before the screen opens (the "New work order" dialog), which creates the order and opens it as a saved one.
  const [notes, setNotes] = useState('')
  const [phaseId, setPhaseId] = useState('')
  const [responsibleUserId, setResponsibleUserId] = useState('')
  const [promised, setPromised] = useState(EMPTY_PROMISED)
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER)
  const [vehicle, setVehicle] = useState(EMPTY_VEHICLE)
  const [estimateItems, setEstimateItems] = useState<EstimateItemRow[]>([])
  const [spareParts, setSpareParts] = useState<SparePartRow[]>([])

  const isPlateValid = useIsPlateValid(vehicle)
  const plateMask = usePlateMaskAvailable()
  const canSave =
    !spareParts.some(isSparePartRowMissingName) &&
    !isPromisedIncomplete(promised) &&
    isCompletePhone(customer.phone) &&
    isValidEmail(customer.email) &&
    isPlateValid &&
    !mutation.isPending
  const isDirty =
    JSON.stringify({ notes, phaseId, responsibleUserId, promised, customer, vehicle, estimateItems, spareParts }) !== EMPTY_FORM
  const { allowLeaving } = useUnsavedChangesGuard(isDirty)

  // `closePhaseId`: create the order straight into "Closed Order", i.e. save and close it in one go.
  function submit(closePhaseId?: string) {
    mutation.mutate(
      {
        orderNumber: null,
        phaseId: closePhaseId ?? (phaseId || null),
        notes: notes.trim() ? notes.trim() : null,
        customer: buildCustomerPayload(customer),
        vehicle: buildVehiclePayload(vehicle, plateMask),
        mileage: buildOrderMileage(vehicle),
        promisedAt: buildPromisedAt(promised, zone),
        responsibleUserId: responsibleUserId || null,
        estimateItems: buildEstimateItemsPayload(estimateItems),
        spareParts: buildSparePartsPayload(spareParts),
      },
      {
        onSuccess: (workOrder) => {
          // The server picks the number on save, so it can differ from the preview if someone saved in between.
          toasters.success(
            closePhaseId
              ? t('workOrderForm.closeSuccess')
              : t('workOrderForm.createSuccess', { number: workOrder.orderNumber }),
          )
          allowLeaving()
          navigate('/orders', { replace: true })
        },
        onError: (error) => {
          toasters.error(extractErrorMessage(error, t(closePhaseId ? 'workOrderForm.closeError' : 'workOrderForm.createError')))
        },
      },
    )
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!canSave) {
      return
    }

    submit()
  }

  // The Close button and choosing "Closed Order" in the phase select both end up here.
  async function handleCloseOrder() {
    if (!closedPhaseId) {
      return
    }

    if (!canSave) {
      toasters.error(t('workOrderForm.closeNeedsValidData'))
      return
    }

    const confirmed = await confirm({
      title: t('workOrderForm.closeConfirmTitle'),
      message: t('workOrderForm.closeConfirmMessage'),
      confirmLabel: t('workOrderForm.closeOrder'),
    })

    if (confirmed) {
      submit(closedPhaseId)
    }
  }

  if (!shopSettings) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  // Without automatic numbering an order starts from the number dialog on the orders list, not from this screen.
  if (!shopSettings.orderNumbering.enabled) {
    return <Navigate to="/orders" replace />
  }

  return (
    <WorkOrderFormLayout
      title={t('workOrderForm.newTitle')}
      onCancel={() => navigate('/orders')}
      customer={customer}
      onCustomerChange={setCustomer}
      vehicle={vehicle}
      onVehicleChange={setVehicle}
      orderNumberPreview={shopSettings.orderNumbering.nextFullNumber}
      phaseId={phaseId}
      onPhaseChange={setPhaseId}
      responsibleUserId={responsibleUserId}
      onResponsibleChange={setResponsibleUserId}
      promised={promised}
      onPromisedChange={setPromised}
      notes={notes}
      onNotesChange={setNotes}
      estimateItems={estimateItems}
      onEstimateItemsChange={setEstimateItems}
      discountType={shopSettings.discountType}
      taxPercent={shopSettings.priceIncludesTax ? (shopSettings.taxPercent ?? null) : null}
      spareParts={spareParts}
      onSparePartsChange={setSpareParts}
      onSubmit={handleSubmit}
      saving={mutation.isPending}
      saveLabel={t('workOrderForm.createLabel')}
      canSave={canSave}
      onCloseOrder={handleCloseOrder}
    />
  )
}
