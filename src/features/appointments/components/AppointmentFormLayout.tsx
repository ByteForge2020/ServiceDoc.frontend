import type { FormEvent } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import type { AppointmentSettings } from '../../../api/appointmentSettingsApi'
import { AutoNumberField } from '../../../components/form/AutoNumberField'
import { FormCancelButton, FormPageActions, FormPageHeader, FormSaveButton } from '../../../components/form/FormPageHeader'
import { FormTextField } from '../../../components/form/FormTextField'
import { MANUAL_NUMBER_MAX_LENGTH } from '../../../utils/numbering'
import { CustomerInformationCard, type CustomerFormState } from '../../workOrders/components/CustomerInformationCard'
import { VehicleInformationCard, type VehicleFormState } from '../../workOrders/components/VehicleInformationCard'
import type { AppointmentReason } from '../types'
import { AppointmentReasonsField } from './AppointmentReasonsField'
import { AppointmentTimeSection } from './AppointmentTimeSection'

/** How the appointment's number is shown in the card on the right. */
export type AppointmentNumberField =
  // A saved appointment: its number, locked (a saved number is final).
  | { kind: 'fixed'; value: string }
  // Creating, automatic numbering is on: the number it would get now, locked (the server assigns the real one on save).
  | { kind: 'preview'; value: string }
  // Creating, automatic numbering is off: typed here, up to 15 characters.
  | { kind: 'input'; value: string; onChange: (value: string) => void; error: boolean }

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
}: AppointmentFormLayoutProps) {
  const { t } = useTranslation()

  return (
    // The form wraps the header too, so the Save button up there submits it.
    <Box component="form" onSubmit={onSubmit} noValidate>
      <Stack>
        <FormPageHeader
          title={title}
          onBack={onBack}
          backAriaLabel={t('appointmentForm.backAria')}
          actions={
            <FormPageActions>
              <FormCancelButton onClick={onCancel} disabled={saving}>
                {t('common.cancel')}
              </FormCancelButton>
              <FormSaveButton loading={saving} disabled={!canSave}>
                {saveLabel}
              </FormSaveButton>
            </FormPageActions>
          }
        />

        <Stack spacing={3}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '3fr 1fr' },
              gap: 3,
              alignItems: 'start',
            }}
          >
            <Stack spacing={3}>
              <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                    alignItems: 'start',
                    gap: 4,
                  }}
                >
                  <CustomerInformationCard value={customer} onChange={onCustomerChange} />
                  <VehicleInformationCard value={vehicle} onChange={onVehicleChange} customerId={customer.customerId} />
                </Box>
              </Paper>

              <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
                <Stack spacing={3}>
                  <Typography variant="h4" component="h2">
                    {t('appointmentForm.reasonTitle')}
                  </Typography>
                  <AppointmentReasonsField reasons={reasons} onChange={onReasonsChange} />
                </Stack>
              </Paper>

              <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
                <AppointmentTimeSection
                  date={date}
                  onDateChange={onDateChange}
                  minutes={minutes}
                  onMinutesChange={onMinutesChange}
                  settings={settings}
                />
              </Paper>
            </Stack>

            <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
              <Stack spacing={3}>
                <Typography variant="h4" component="h2">
                  {t('appointmentForm.numberTitle')}
                </Typography>
                {numberField.kind === 'fixed' && (
                  <FormTextField label={t('appointmentForm.numberLabel')} value={numberField.value} disabled />
                )}
                {numberField.kind === 'preview' && (
                  <AutoNumberField
                    label={t('appointmentForm.numberLabel')}
                    value={numberField.value}
                    hint={t('appointmentForm.numberAutoHint')}
                  />
                )}
                {numberField.kind === 'input' && (
                  <FormTextField
                    label={t('appointmentForm.numberLabel')}
                    placeholder={t('appointmentForm.numberPlaceholder')}
                    value={numberField.value}
                    onChange={(event) => numberField.onChange(event.target.value)}
                    error={numberField.error}
                    helperText={numberField.error ? t('appointmentForm.numberInUse') : undefined}
                    slotProps={{ htmlInput: { maxLength: MANUAL_NUMBER_MAX_LENGTH } }}
                    required
                  />
                )}
              </Stack>
            </Paper>
          </Box>
        </Stack>
      </Stack>
    </Box>
  )
}
