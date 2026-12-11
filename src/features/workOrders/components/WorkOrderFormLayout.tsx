import type { FormEvent } from 'react'
import { useState } from 'react'
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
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
import { ReadOnlyScope } from '../../../components/ReadOnlyScope'
import type { EstimateItemRow, PromisedFormState, SparePartRow } from '../workOrderForm'
import { CustomerInformationCard, type CustomerFormState } from './CustomerInformationCard'
import { EstimateTab } from './estimate/EstimateTab'
import { OrderInformationCard } from './OrderInformationCard'
import { ProductsTab } from './products/ProductsTab'
import { VehicleInformationCard, type VehicleFormState } from './VehicleInformationCard'

interface WorkOrderFormLayoutProps {
  title: string
  onBack: () => void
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
  onBack,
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

  return (
    // The form wraps the header too, so the Save button up there submits it.
    <Box component="form" onSubmit={onSubmit} noValidate>
      <Stack>
        <FormPageHeader
          title={title}
          onBack={onBack}
          backAriaLabel={t('workOrderForm.backAria')}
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
        >
          {/* The tabs ride along with the header, so the section being edited is always in view. */}
          <Stack direction="row" sx={{ alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tab} onChange={(_event, newValue: number) => setTab(newValue)} sx={{ flexGrow: 1, borderBottom: 'none' }}>
              <Tab label={t('workOrderForm.generalInformation')} value={0} />
              <Tab label={t('workOrderForm.estimate')} value={1} />
              <Tab label={t('workOrderForm.products')} value={2} />
            </Tabs>
            {onPrintPdf && (
              <Tooltip title={t('workOrderForm.printPdf')}>
                <span>
                  <IconButton onClick={onPrintPdf} disabled={printingPdf} aria-label={t('workOrderForm.printPdf')}>
                    {printingPdf ? <CircularProgress size={24} /> : <PrintIcon />}
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Stack>
        </FormPageHeader>

        <Stack spacing={3}>
          {/* The tabs stay clickable on a closed order; only what is inside them is locked. */}
          <ReadOnlyScope active={readOnly}>
            {tab === 0 && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
                  gap: 3,
                  alignItems: 'start',
                }}
              >
                {/* Customer and vehicle side by side while each card keeps a comfortable width, stacked below that. */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
                    gap: 3,
                  }}
                >
                  <FormSection icon={<PersonOutlinedIcon />} title={t('customerInformation.title')}>
                    <CustomerInformationCard value={customer} onChange={onCustomerChange} compact />
                  </FormSection>

                  <FormSection icon={<DirectionsCarOutlinedIcon />} title={t('vehicleInformation.title')}>
                    <VehicleInformationCard
                      value={vehicle}
                      onChange={onVehicleChange}
                      visitMileage
                      customerId={customer.customerId}
                      compact
                    />
                  </FormSection>
                </Box>

                <FormSection icon={<AssignmentOutlinedIcon />} title={t('orderInformation.title')}>
                  <OrderInformationCard
                    orderNumberPreview={orderNumberPreview}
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
              <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
                <EstimateTab
                  items={estimateItems}
                  onItemsChange={onEstimateItemsChange}
                  discountType={discountType}
                  taxPercent={taxPercent}
                />
              </Paper>
            )}

            {tab === 2 && (
              <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
                <ProductsTab spareParts={spareParts} onSparePartsChange={onSparePartsChange} />
              </Paper>
            )}
          </ReadOnlyScope>
        </Stack>
      </Stack>
    </Box>
  )
}
