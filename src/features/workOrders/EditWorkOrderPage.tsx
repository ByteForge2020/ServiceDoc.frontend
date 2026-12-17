import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { extractErrorMessage } from '../../api/errorMessage'
import { useConfirm } from '../../app/confirm/useConfirm'
import { useShopSettingsQuery } from '../../app/shop/queries'
import { useIsPlateValid, usePlateMaskAvailable } from '../../app/shop/usePlateMask'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { useToasters } from '../../app/toasters/useToasters'
import { useUnsavedChangesGuard } from '../../app/unsavedChanges/useUnsavedChangesGuard'
import { usePhasesQuery } from '../settings/phases/queries'
import { WorkOrderFormLayout } from './components/WorkOrderFormLayout'
import { isValidEmail } from '../../utils/email'
import { isCompletePhone } from '../../utils/phoneMask'
import { downloadBlob } from '../../utils/downloadBlob'
import { formatShopDateTime } from '../../utils/formatShopDateTime'
import { useDownloadWorkOrderPdfMutation, useUpdateWorkOrderMutation, useWorkOrderQuery } from './queries'
import { useReopenWorkOrder } from './useReopenWorkOrder'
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
  customerToFormState,
  estimateItemsToFormState,
  isPromisedIncomplete,
  isSparePartRowMissingName,
  promisedToFormState,
  sparePartsToFormState,
  orderVehicleToFormState,
  type EstimateItemRow,
  type SparePartRow,
} from './workOrderForm'

export function EditWorkOrderPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toasters = useToasters()
  const { data: workOrder, isPending: isLoadingWorkOrder } = useWorkOrderQuery(id)
  const confirm = useConfirm()
  const zone = useShopTimeZone()
  const { data: shopSettings } = useShopSettingsQuery()
  const mutation = useUpdateWorkOrderMutation(id ?? '')
  const { reopen, isReopening } = useReopenWorkOrder()
  const pdfMutation = useDownloadWorkOrderPdfMutation(id ?? '')
  const { data: phases = [] } = usePhasesQuery()
  const closedPhaseId = phases.find((phase) => phase.systemType === 'Closed')?.id
  const closedInfoShownFor = useRef<string | null>(null)

  const [notes, setNotes] = useState('')
  const [phaseId, setPhaseId] = useState('')
  const [responsibleUserId, setResponsibleUserId] = useState('')
  const [promised, setPromised] = useState(EMPTY_PROMISED)
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER)
  const [vehicle, setVehicle] = useState(EMPTY_VEHICLE)
  const [estimateItems, setEstimateItems] = useState<EstimateItemRow[]>([])
  const [spareParts, setSpareParts] = useState<SparePartRow[]>([])
  const [initializedKey, setInitializedKey] = useState<string | undefined>(undefined)
  // What the form held when it was filled from the order; rows carry random keys, so it cannot be rebuilt from `workOrder` later.
  const [savedState, setSavedState] = useState<string | undefined>(undefined)
  // The phase is part of the key: returning a closed order to work changes it, which refills the form from the reopened order.
  const initKey = workOrder ? `${workOrder.id}:${workOrder.phaseId}` : undefined
  const initialized = initializedKey === initKey

  // Adjusting state when the query result arrives, per React's "you might not need an Effect"
  // guidance: setting state during render (guarded by the key check) avoids an extra effect pass.
  // The shop's zone is needed to read the promised time, and it reads "UTC" until the shop settings arrive.
  if (workOrder && shopSettings && !initialized) {
    const initial = {
      notes: workOrder.notes ?? '',
      phaseId: workOrder.phaseId,
      responsibleUserId: workOrder.responsibleUserId ?? '',
      promised: promisedToFormState(workOrder.promisedAt, zone),
      customer: customerToFormState(workOrder.customer),
      vehicle: orderVehicleToFormState(workOrder.vehicle, workOrder.mileage),
      estimateItems: estimateItemsToFormState(workOrder.estimateItems),
      spareParts: sparePartsToFormState(workOrder.spareParts),
    }

    setInitializedKey(initKey)
    setSavedState(JSON.stringify(initial))
    setNotes(initial.notes)
    setPhaseId(initial.phaseId)
    setResponsibleUserId(initial.responsibleUserId)
    setPromised(initial.promised)
    setCustomer(initial.customer)
    setVehicle(initial.vehicle)
    setEstimateItems(initial.estimateItems)
    setSpareParts(initial.spareParts)
  }

  const isDirty =
    JSON.stringify({ notes, phaseId, responsibleUserId, promised, customer, vehicle, estimateItems, spareParts }) !== savedState
  const isPlateValid = useIsPlateValid(vehicle)
  const plateMask = usePlateMaskAvailable()
  const canSave =
    !spareParts.some(isSparePartRowMissingName) &&
    !isPromisedIncomplete(promised) &&
    isCompletePhone(customer.phone) &&
    isValidEmail(customer.email) &&
    isPlateValid &&
    !mutation.isPending
  const { allowLeaving } = useUnsavedChangesGuard(initialized && isDirty)

  // A closed order is read-only, so say so (and who closed it) when it is opened.
  useEffect(() => {
    if (!workOrder?.isClosed || closedInfoShownFor.current === workOrder.id) {
      return
    }

    closedInfoShownFor.current = workOrder.id

    const date = formatShopDateTime(workOrder.closedAt, zone)

    void confirm({
      title: t('workOrderForm.closedInfoTitle'),
      message: workOrder.closedByName
        ? t('workOrderForm.closedInfoBy', { name: workOrder.closedByName, date })
        : t('workOrderForm.closedInfoAt', { date }),
      confirmLabel: t('common.ok'),
      hideCancel: true,
    })
  }, [workOrder, zone, confirm, t])

  // `closePhaseId`: save the edits and close the order in the same request.
  function submit(closePhaseId?: string) {
    mutation.mutate(
      {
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
        onSuccess: () => {
          toasters.success(t(closePhaseId ? 'workOrderForm.closeSuccess' : 'workOrderForm.updateSuccess'))
          allowLeaving()
          navigate('/orders', { replace: true })
        },
        onError: (error) => {
          toasters.error(extractErrorMessage(error, t(closePhaseId ? 'workOrderForm.closeError' : 'workOrderForm.updateError')))
        },
      },
    )
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!workOrder) {
      return
    }

    submit()
  }

  // The Close button and choosing "Closed Order" in the phase select both end up here.
  async function handleCloseOrder() {
    if (!closedPhaseId || !workOrder) {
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

  // Back to the phase it was in when it was closed; the reopened order refills the form and unlocks it.
  function handleReopen() {
    if (workOrder) {
      void reopen(workOrder)
    }
  }

  // The PDF is rendered by the backend from the saved order, so unsaved form edits are not included.
  function handlePrintPdf() {
    if (!workOrder) {
      return
    }

    pdfMutation.mutate(undefined, {
      onSuccess: (blob) => downloadBlob(blob, `WorkOrder-${workOrder.orderNumber}.pdf`),
      onError: () => toasters.error(t('workOrderForm.printPdfError')),
    })
  }

  if (isLoadingWorkOrder || !workOrder || !initialized) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <WorkOrderFormLayout
      title={t('workOrderForm.detailsTitle')}
      onCancel={() => navigate('/orders')}
      workOrder={workOrder}
      customer={customer}
      onCustomerChange={setCustomer}
      vehicle={vehicle}
      onVehicleChange={setVehicle}
      phaseId={phaseId}
      onPhaseChange={setPhaseId}
      savedPhase={{ id: workOrder.phaseId, name: workOrder.phaseName }}
      responsibleUserId={responsibleUserId}
      onResponsibleChange={setResponsibleUserId}
      promised={promised}
      onPromisedChange={setPromised}
      notes={notes}
      onNotesChange={setNotes}
      estimateItems={estimateItems}
      onEstimateItemsChange={setEstimateItems}
      discountType={workOrder.discountType}
      taxPercent={workOrder.taxPercent}
      spareParts={spareParts}
      onSparePartsChange={setSpareParts}
      onSubmit={handleSubmit}
      saving={mutation.isPending}
      saveLabel={t('workOrderForm.saveLabel')}
      canSave={canSave}
      isDirty={isDirty}
      readOnly={workOrder.isClosed}
      onCloseOrder={handleCloseOrder}
      onReopen={handleReopen}
      reopening={isReopening}
      onPrintPdf={handlePrintPdf}
      printingPdf={pdfMutation.isPending}
    />
  )
}
