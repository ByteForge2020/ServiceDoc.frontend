import type { ReactNode } from 'react'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { AutoNumberField } from '../../../components/form/AutoNumberField'
import { useFormatPhone } from '../../../app/shop/useFormatPhone'
import { BrandLogo } from '../../../components/BrandLogo'
import { LicensePlate } from '../../../components/LicensePlate'
import { FormTextField } from '../../../components/form/FormTextField'
import { minutesToLabel } from '../../../utils/timeGrid'
import { MANUAL_NUMBER_MAX_LENGTH } from '../../../utils/numbering'
import type { CustomerFormState } from '../../workOrders/components/CustomerInformationCard'
import type { VehicleFormState } from '../../workOrders/components/VehicleInformationCard'
import { formatWeekdayDate } from '../appointmentFormat'
import type { AppointmentReason } from '../types'

/** How the appointment's number is shown at the top of the summary. */
export type AppointmentNumberField =
  // A saved appointment: its number, locked (a saved number is final).
  | { kind: 'fixed'; value: string }
  // Creating, automatic numbering is on: the number it would get now, locked (the server assigns the real one on save).
  | { kind: 'preview'; value: string }
  // Creating, automatic numbering is off: typed here, up to 15 characters.
  | { kind: 'input'; value: string; onChange: (value: string) => void; error: boolean }

interface AppointmentSummaryCardProps {
  numberField: AppointmentNumberField
  customer: CustomerFormState
  vehicle: VehicleFormState
  reasons: AppointmentReason[]
  date: DateTime | null
  minutes: number | null
  durationMinutes: number
}

function SummaryRow({
  label,
  primary,
  secondary,
  leading,
}: {
  label: string
  primary: ReactNode
  secondary?: ReactNode
  leading?: ReactNode
}) {
  const { t } = useTranslation()

  return (
    <Stack spacing={0.5}>
      <Typography variant="captionStrong">
        {label}
      </Typography>
      {primary ? (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          {leading}
          <Typography variant="body1" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>
            {primary}
          </Typography>
        </Stack>
      ) : (
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          {t('appointmentForm.summaryEmpty')}
        </Typography>
      )}
      {primary && secondary && (
        <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
          {secondary}
        </Typography>
      )}
    </Stack>
  )
}

/**
 * The card beside the form: the appointment's number and a live recap of what has been picked so far, so the user sees
 * the whole booking in one place without scrolling back through the form.
 */
export function AppointmentSummaryCard({
  numberField,
  customer,
  vehicle,
  reasons,
  date,
  minutes,
  durationMinutes,
}: AppointmentSummaryCardProps) {
  const { t, i18n } = useTranslation()
  const formatPhone = useFormatPhone()

  const customerName = `${customer.firstName} ${customer.lastName}`.trim()
  const vehicleName = [vehicle.brandName, vehicle.modelName, vehicle.year].filter(Boolean).join(' ')
  const dateLabel = date?.isValid ? formatWeekdayDate(date, i18n.language) : ''
  const timeLabel =
    minutes === null ? '' : `${minutesToLabel(minutes)} – ${minutesToLabel(minutes + durationMinutes)}`

  return (
    <Paper
      variant="outlined"
      component="aside"
      aria-label={t('appointmentForm.summaryTitle')}
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: '12px',
        // Stays in view under the sticky page header while a long form scrolls. The offset is where the page content starts
        // (app bar 64 + header block 96), so at the top of the page the card lines up with the cards beside it.
        position: { lg: 'sticky' },
        top: { lg: 160 },
      }}
    >
      <Stack spacing={3}>
        {numberField.kind === 'fixed' && (
          <FormTextField
            label={t('appointmentForm.numberLabel')}
            value={numberField.value}
            slotProps={{
              input: {
                readOnly: true,
                endAdornment: (
                  <InputAdornment position="end">
                    <LockOutlinedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.default', fontWeight: 600 } }}
          />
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

        <Divider />

        <Stack spacing={3}>
          <SummaryRow
            label={t('appointmentForm.summaryCustomer')}
            primary={customerName}
            secondary={formatPhone(customer.phone) || customer.email}
          />
          <SummaryRow
            label={t('appointmentForm.summaryVehicle')}
            primary={vehicleName}
            secondary={vehicle.licensePlate && <LicensePlate value={vehicle.licensePlate} country={vehicle.plateCountry} />}
            leading={<BrandLogo name={vehicle.brandName} size="small" />}
          />
          <SummaryRow
            label={t('appointmentForm.reasonTitle')}
            primary={
              reasons.length > 0 ? (
                <Box component="span" sx={{ display: 'block' }}>
                  {reasons.map((reason) => (
                    <Box key={reason.id} component="span" sx={{ display: 'block' }}>
                      {reason.name}
                    </Box>
                  ))}
                </Box>
              ) : null
            }
          />
          <SummaryRow
            label={t('appointmentForm.summaryWhen')}
            primary={dateLabel}
            secondary={timeLabel || t('appointmentForm.summaryTimeNotChosen')}
          />
        </Stack>
      </Stack>
    </Paper>
  )
}
