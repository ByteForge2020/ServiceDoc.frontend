import type { FormEvent } from 'react'
import { useState } from 'react'
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined'
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import PrintIcon from '@mui/icons-material/Print'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Tooltip from '@mui/material/Tooltip'
import { useTranslation } from 'react-i18next'
import type { DiscountType } from '../../../app/shop/shopApi'
import { FormCancelButton, FormPageActions, FormPageHeader, FormSaveButton } from '../../../components/form/FormPageHeader'
import { FormSection } from '../../../components/form/FormSection'
import { useAppBarTitle } from '../../../components/layout/useAppBarTitle'
import { ReadOnlyScope } from '../../../components/ReadOnlyScope'
import { faintDivider, tableBorder } from '../../../theme'
import type { WorkOrder } from '../types'
import type { EstimateItemRow, PromisedFormState, SparePartRow } from '../workOrderForm'
import { CustomerInformationCard, type CustomerFormState } from './CustomerInformationCard'
import { EstimateTab } from './estimate/EstimateTab'
import { WorkOrderActivityDialog } from './activity/WorkOrderActivityDialog'
import { WorkOrderShareLinkDialog } from './shareLink/WorkOrderShareLinkDialog'
import { OrderInformationCard } from './OrderInformationCard'
import { ProductsTab } from './products/ProductsTab'
import { useCustomerVehicleSelection } from './useCustomerVehicleSelection'
import { VehicleInformationCard, type VehicleFormState } from './VehicleInformationCard'
import { WorkOrderSummaryBar } from './WorkOrderSummaryBar'

interface WorkOrderFormLayoutProps {
  /** Shown in the app bar, in place of the section's name. */
  title: string
  /** A saved order: its read-only facts are shown above the tabs. Absent on the create screen, where there is nothing to show yet. */
  workOrder?: Pick<WorkOrder, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt' | 'appointmentId' | 'appointmentNumber'>
  customer: CustomerFormState
  onCustomerChange: (value: CustomerFormState) => void
  vehicle: VehicleFormState
  onVehicleChange: (value: VehicleFormState) => void
  /** Create screen under automatic numbering only: the number the order would get now (see `OrderInformationCard`). */
  orderNumberPreview?: string
  phaseId: string
  onPhaseChange: (value: string) => void
  savedPhase?: { id: string; name: string }
  responsibleUserId: string
  onResponsibleChange: (value: string) => void
  promised: PromisedFormState
  onPromisedChange: (value: PromisedFormState) => void
  notes: string
  onNotesChange: (value: string) => void
  estimateItems: EstimateItemRow[]
  onEstimateItemsChange: (value: EstimateItemRow[]) => void
  /** How the estimate's discounts are read: the order's own type when editing, the shop's current one when creating. */
  discountType: DiscountType
  /** The tax rate the estimate's taxes are worked out at: the order's own when editing, the shop's current one when creating. */
  taxPercent: number | null
  spareParts: SparePartRow[]
  onSparePartsChange: (value: SparePartRow[]) => void
  onSubmit: (event: FormEvent) => void
  onCancel: () => void
  saving: boolean
  saveLabel: string
  canSave: boolean
  /** Save stays disabled until the form differs from what was loaded; the create screen has nothing loaded, so it is always true there. */
  isDirty?: boolean
  /** A closed order: every field is locked, Save is gone and the Close button turns into "Return to work". */
  readOnly?: boolean
  /** Asks to save and close the order (with its own confirmation). */
  onCloseOrder: () => void
  onReopen?: () => void
  reopening?: boolean
  onPrintPdf?: () => void
  printingPdf?: boolean
}

export function WorkOrderFormLayout({
  title,
  workOrder,
  customer,
  onCustomerChange,
  vehicle,
  onVehicleChange,
  orderNumberPreview,
  phaseId,
  onPhaseChange,
  savedPhase,
  responsibleUserId,
  onResponsibleChange,
  promised,
  onPromisedChange,
  notes,
  onNotesChange,
  estimateItems,
  onEstimateItemsChange,
  discountType,
  taxPercent,
  spareParts,
  onSparePartsChange,
  onSubmit,
  onCancel,
  saving,
  saveLabel,
  canSave,
  isDirty = true,
  readOnly = false,
  onCloseOrder,
  onReopen,
  reopening = false,
  onPrintPdf,
  printingPdf = false,
}: WorkOrderFormLayoutProps) {
  const { t } = useTranslation()
  const [tab, setTab] = useState(0)
  const [activityOpen, setActivityOpen] = useState(false)
  const [shareLinkOpen, setShareLinkOpen] = useState(false)
  const { selectLatestVehicle, selectVehicleOwner, replaceCustomer, replaceVehicle } = useCustomerVehicleSelection(
    customer,
    onCustomerChange,
    onVehicleChange,
  )
  useAppBarTitle(title)

  return (
    // The form wraps the header too, so the Save button up there submits it.
    <Box component="form" onSubmit={onSubmit} noValidate>
      <Stack>
        <FormPageHeader
          leading={
            <Tabs value={tab} onChange={(_event, newValue: number) => setTab(newValue)}>
              <Tab label={t('workOrderForm.generalInformation')} value={0} />
              <Tab label={t('workOrderForm.estimate')} value={1} />
              <Tab label={t('workOrderForm.products')} value={2} />
            </Tabs>
          }
          actions={
            <FormPageActions>
              {readOnly ? (
                <Button variant="outlined" startIcon={<LockOpenOutlinedIcon />} onClick={onReopen} loading={reopening}>
                  {t('workOrderForm.reopenOrder')}
                </Button>
              ) : (
                <Button variant="outlined" startIcon={<LockOutlinedIcon />} onClick={onCloseOrder} disabled={!canSave || saving}>
                  {t('workOrderForm.closeOrder')}
                </Button>
              )}

              {/* A thin rule keeps "close the order" apart from the plain save / leave pair. */}
              <Divider orientation="vertical" flexItem sx={{ my: 0.5 }} />

              <FormCancelButton onClick={onCancel} disabled={saving}>
                {readOnly ? t('common.back') : t('common.cancel')}
              </FormCancelButton>
              {!readOnly && (
                <FormSaveButton loading={saving} disabled={!canSave || !isDirty}>
                  {saveLabel}
                </FormSaveButton>
              )}
            </FormPageActions>
          }
        />

        {/* One card for the whole body: the summary strip on top, then the tab's content, with the sections of the first tab ruled apart. */}
        <Paper variant="outlined" sx={{ borderRadius: '12px', overflow: 'hidden', border: tableBorder }}>
          {workOrder && (
            <WorkOrderSummaryBar
              workOrder={workOrder}
              actions={
                <>
                  <Tooltip title={t('workOrderActivity.open')}>
                    <IconButton size="small" onClick={() => setActivityOpen(true)} aria-label={t('workOrderActivity.open')}>
                      <HistoryOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title={t('shareLink.open')}>
                    <IconButton size="small" onClick={() => setShareLinkOpen(true)} aria-label={t('shareLink.open')}>
                      <LinkOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  {onPrintPdf && (
                    <Tooltip title={t('workOrderForm.printPdf')}>
                      <span>
                        <IconButton size="small" onClick={onPrintPdf} disabled={printingPdf} aria-label={t('workOrderForm.printPdf')}>
                          {printingPdf ? <CircularProgress size={20} /> : <PrintIcon fontSize="small" />}
                        </IconButton>
                      </span>
                    </Tooltip>
                  )}
                </>
              }
            />
          )}

          {workOrder && shareLinkOpen && (
            <WorkOrderShareLinkDialog
              workOrderId={workOrder.id}
              orderNumber={workOrder.orderNumber}
              onClose={() => setShareLinkOpen(false)}
            />
          )}

          {workOrder && activityOpen && (
            <WorkOrderActivityDialog
              workOrderId={workOrder.id}
              orderNumber={workOrder.orderNumber}
              discountType={discountType}
              onClose={() => setActivityOpen(false)}
            />
          )}

          {/* The tabs stay clickable on a closed order; only what is inside them is locked. */}
          <ReadOnlyScope active={readOnly}>
            {tab === 0 && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: 'repeat(2, minmax(0, 1fr))',
                    lg: 'repeat(3, minmax(0, 1fr))',
                  },
                  '& > section': { position: 'relative' },
                  // Stacked (and, from md, the order below the pair) the sections are ruled apart by a full-width line.
                  '& > section + section': { borderTop: { xs: tableBorder, md: 'none' } },
                  '& > section:nth-of-type(3)': { borderTop: { xs: tableBorder, lg: 'none' }, gridColumn: { md: '1 / -1', lg: 'auto' } },
                  // Side by side they are ruled by a vertical line that leaves a margin at the top and bottom (80% of the height).
                  '& > section:nth-of-type(n + 2)::before': {
                    content: '""',
                    position: 'absolute',
                    top: '10%',
                    bottom: '10%',
                    left: 0,
                    width: '1px',
                    bgcolor: faintDivider,
                    display: 'none',
                  },
                  '& > section:nth-of-type(2)::before': { display: { md: 'block' } },
                  '& > section:nth-of-type(3)::before': { display: { lg: 'block' } },
                }}
              >
                <FormSection embedded icon={<PersonOutlinedIcon />} title={t('customerInformation.title')}>
                  <CustomerInformationCard
                    value={customer}
                    onChange={onCustomerChange}
                    onCustomerSelected={selectLatestVehicle}
                    onReplace={replaceCustomer}
                    compact
                  />
                </FormSection>

                <FormSection embedded icon={<DirectionsCarOutlinedIcon />} title={t('vehicleInformation.title')}>
                  <VehicleInformationCard
                    value={vehicle}
                    onChange={onVehicleChange}
                    customerId={customer.customerId}
                    onOwnerSelected={selectVehicleOwner}
                    onReplace={replaceVehicle}
                    visitMileage
                    compact
                  />
                </FormSection>

                <FormSection embedded icon={<AssignmentOutlinedIcon />} title={t('orderInformation.title')}>
                  <OrderInformationCard
                    orderNumberPreview={orderNumberPreview}
                    orderNumber={workOrder?.orderNumber}
                    phaseId={phaseId}
                    onPhaseChange={onPhaseChange}
                    savedPhase={savedPhase}
                    onRequestClose={onCloseOrder}
                    responsibleUserId={responsibleUserId}
                    onResponsibleChange={onResponsibleChange}
                    promised={promised}
                    onPromisedChange={onPromisedChange}
                    notes={notes}
                    onNotesChange={onNotesChange}
                    compact
                  />
                </FormSection>
              </Box>
            )}

            {tab === 1 && (
              <Box sx={{ p: 4 }}>
                <EstimateTab
                  items={estimateItems}
                  onItemsChange={onEstimateItemsChange}
                  discountType={discountType}
                  taxPercent={taxPercent}
                />
              </Box>
            )}

            {tab === 2 && (
              <Box sx={{ p: 4 }}>
                <ProductsTab spareParts={spareParts} onSparePartsChange={onSparePartsChange} />
              </Box>
            )}
          </ReadOnlyScope>
        </Paper>
      </Stack>
    </Box>
  )
}
