import type { FormEvent } from 'react'
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined'
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import type { AppointmentSettings } from '../../../api/appointmentSettingsApi'
import { FormCancelButton, FormPageActions, FormPageHeader, FormPageTitle, FormSaveButton } from '../../../components/form/FormPageHeader'
import { FormSection } from '../../../components/form/FormSection'
import { CustomerInformationCard, type CustomerFormState } from '../../workOrders/components/CustomerInformationCard'
import { useCustomerVehicleSelection } from '../../workOrders/components/useCustomerVehicleSelection'
import { VehicleInformationCard, type VehicleFormState } from '../../workOrders/components/VehicleInformationCard'
import type { AppointmentReason } from '../types'
import { AppointmentReasonsField } from './AppointmentReasonsField'
import { AppointmentSummaryCard, type AppointmentNumberField } from './AppointmentSummaryCard'
import { AppointmentTimeSection } from './AppointmentTimeSection'

export type { AppointmentNumberField }

interface AppointmentFormLayoutProps {
  title: string
  onBack: () => void
  customer: CustomerFormState
  onCustomerChange: (value: CustomerFormState) => void
  vehicle: VehicleFormState
  onVehicleChange: (value: VehicleFormState) => void
  reasons: AppointmentReason[]
  onReasonsChange: (reasons: AppointmentReason[]) => void
  date: DateTime | null
  onDateChange: (value: DateTime | null) => void
  minutes: number | null
  onMinutesChange: (value: number) => void
  settings: AppointmentSettings
  numberField: AppointmentNumberField
  onSubmit: (event: FormEvent) => void
  onCancel: () => void
  saving: boolean
  saveLabel: string
  canSave: boolean
  /** False while nothing was changed since the form opened: there is nothing to save yet. */
  isDirty?: boolean
}

export function AppointmentFormLayout({
  title,
  onBack,
  customer,
  onCustomerChange,
  vehicle,
  onVehicleChange,
  reasons,
  onReasonsChange,
  date,
  onDateChange,
  minutes,
  onMinutesChange,
  settings,
  numberField,
  onSubmit,
  onCancel,
  saving,
  saveLabel,
  canSave,
  isDirty = true,
}: AppointmentFormLayoutProps) {
  const { t } = useTranslation()
  const { selectLatestVehicle, selectVehicleOwner, replaceCustomer, replaceVehicle } = useCustomerVehicleSelection(
    customer,
    onCustomerChange,
    onVehicleChange,
  )

  return (
    // The form wraps the header too, so the Save button up there submits it.
    <Box component="form" onSubmit={onSubmit} noValidate>
      <Stack>
        <FormPageHeader
          leading={<FormPageTitle title={title} onBack={onBack} backAriaLabel={t('appointmentForm.backAria')} />}
          actions={
            <FormPageActions>
              <FormCancelButton onClick={onCancel} disabled={saving}>
                {t('common.cancel')}
              </FormCancelButton>
              <FormSaveButton loading={saving} disabled={!canSave || !isDirty}>
                {saveLabel}
              </FormSaveButton>
            </FormPageActions>
          }
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          <Stack spacing={3}>
            {/* Side by side while each card keeps a comfortable width, stacked below that. */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
                gap: 3,
              }}
            >
              <FormSection icon={<PersonOutlinedIcon />} title={t('customerInformation.title')}>
                <CustomerInformationCard
                  value={customer}
                  onChange={onCustomerChange}
                  onCustomerSelected={selectLatestVehicle}
                  onReplace={replaceCustomer}
                  compact
                />
              </FormSection>

              <FormSection icon={<DirectionsCarOutlinedIcon />} title={t('vehicleInformation.title')}>
                <VehicleInformationCard
                  value={vehicle}
                  onChange={onVehicleChange}
                  customerId={customer.customerId}
                  onOwnerSelected={selectVehicleOwner}
                  onReplace={replaceVehicle}
                  compact
                />
              </FormSection>
            </Box>

            <FormSection icon={<BuildOutlinedIcon />} title={t('appointmentForm.reasonTitle')} required>
              <AppointmentReasonsField reasons={reasons} onChange={onReasonsChange} />
            </FormSection>

            <FormSection icon={<EventOutlinedIcon />} title={t('appointmentForm.timeTitle')} required>
              <AppointmentTimeSection
                date={date}
                onDateChange={onDateChange}
                minutes={minutes}
                onMinutesChange={onMinutesChange}
                settings={settings}
              />
            </FormSection>
          </Stack>

          <AppointmentSummaryCard
            numberField={numberField}
            customer={customer}
            vehicle={vehicle}
            reasons={reasons}
            date={date}
            minutes={minutes}
            durationMinutes={settings.defaultAppointmentDurationMinutes}
          />
        </Box>
      </Stack>
    </Box>
  )
}
