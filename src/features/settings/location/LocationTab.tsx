import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { DaySchedule } from '../../../api/appointmentSettingsApi'
import type { LocationInfo } from '../../../api/shopLocationApi'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useToasters } from '../../../app/toasters/useToasters'
import { FormTextField } from '../../../components/form/FormTextField'
import { useAppointmentSettingsQuery, useUpdateWorkScheduleMutation } from '../appointments/queries'
import { useUnsavedChanges } from '../settingsSaveContext'
import { SettingsSaveButton } from '../SettingsSaveSlot'
import { WorkScheduleEditor } from '../WorkScheduleEditor'
import { hasInvalidDay } from '../workSchedule'
import { useLocationInfoQuery, useUpdateLocationInfoMutation } from './queries'

const FORM_ID = 'location-settings-form'

// Match the limits the server keeps them to.
const MAX_ADDRESS_LENGTH = 500
const MAX_PHONE_LENGTH = 50
const MAX_LEGAL_NAME_LENGTH = 300
const MAX_TAX_ID_LENGTH = 30

interface DetailsForm {
  address: string
  phone: string
  legalName: string
  taxId: string
}

function toDetailsForm(location: LocationInfo): DetailsForm {
  return {
    address: location.address ?? '',
    phone: location.phone ?? '',
    legalName: location.legalName ?? '',
    taxId: location.taxId ?? '',
  }
}

/** The shop's own details and its working hours, which every calendar is drawn from. */
export function LocationTab() {
  const { t } = useTranslation()
  const toasters = useToasters()
  const { data: location, isPending: isLocationPending } = useLocationInfoQuery()
  const { data: settings, isPending: isSettingsPending } = useAppointmentSettingsQuery()
  const locationMutation = useUpdateLocationInfoMutation()
  const scheduleMutation = useUpdateWorkScheduleMutation()

  const [details, setDetails] = useState<DetailsForm | null>(null)
  const [schedule, setSchedule] = useState<DaySchedule[] | null>(null)

  // Adopt what was loaded once, then the form owns the values.
  if (location && !details) {
    setDetails(toDetailsForm(location))
  }
  if (settings && !schedule) {
    setSchedule(settings.schedule)
  }

  const saving = locationMutation.isPending || scheduleMutation.isPending

  const detailsDirty =
    !!location && !!details && JSON.stringify(details) !== JSON.stringify(toDetailsForm(location))
  const scheduleDirty = !!settings && !!schedule && JSON.stringify(schedule) !== JSON.stringify(settings.schedule)
  const dirty = detailsDirty || scheduleDirty
  const scheduleInvalid = !!schedule && hasInvalidDay(schedule)
  useUnsavedChanges(dirty)


  function updateDetails(patch: Partial<DetailsForm>) {
    setDetails((previous) => (previous ? { ...previous, ...patch } : previous))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!details || !schedule || saving || hasInvalidDay(schedule)) {
      return
    }

    try {
      await Promise.all([
        locationMutation.mutateAsync({
          address: details.address,
          phone: details.phone,
          legalName: details.legalName,
          taxId: details.taxId,
        }),
        scheduleMutation.mutateAsync(schedule),
      ])
      toasters.success(t('locationInfo.saveSuccess'))
    } catch (error) {
      toasters.error(extractErrorMessage(error, t('locationInfo.saveError')))
    }
  }

  if (isLocationPending || isSettingsPending || !details || !schedule) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box component="form" id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <SettingsSaveButton
        form={FORM_ID}
        label={t('locationInfo.saveLabel')}
        loading={saving}
        disabled={!dirty || scheduleInvalid}
      />
      <Stack spacing={3}>
        <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
          <Stack spacing={3}>
            <Typography variant="h3" component="h2">
              {t('locationInfo.detailsTitle')}
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, rowGap: 2, columnGap: 3 }}>
              <Box sx={{ gridColumn: { md: '1 / -1' }, display: 'flex' }}>
                <FormTextField
                  label={t('locationInfo.address')}
                  placeholder={t('locationInfo.addressPlaceholder')}
                  value={details.address}
                  onChange={(event) => updateDetails({ address: event.target.value })}
                  slotProps={{ htmlInput: { maxLength: MAX_ADDRESS_LENGTH } }}
                />
              </Box>
              <FormTextField
                label={t('locationInfo.phone')}
                placeholder={t('locationInfo.phonePlaceholder')}
                value={details.phone}
                onChange={(event) => updateDetails({ phone: event.target.value })}
                slotProps={{ htmlInput: { maxLength: MAX_PHONE_LENGTH, inputMode: 'tel' } }}
              />
              <Box />
              <FormTextField
                label={t('locationInfo.legalName')}
                placeholder={t('locationInfo.legalNamePlaceholder')}
                value={details.legalName}
                onChange={(event) => updateDetails({ legalName: event.target.value })}
                slotProps={{ htmlInput: { maxLength: MAX_LEGAL_NAME_LENGTH } }}
              />
              <FormTextField
                label={t('locationInfo.taxId')}
                placeholder={t('locationInfo.taxIdPlaceholder')}
                value={details.taxId}
                onChange={(event) => updateDetails({ taxId: event.target.value })}
                slotProps={{ htmlInput: { maxLength: MAX_TAX_ID_LENGTH } }}
              />
            </Box>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
          <Stack spacing={3}>
            <Stack spacing={1}>
              <Typography variant="h3" component="h2">
                {t('locationInfo.scheduleTitle')}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('locationInfo.scheduleHint')}
              </Typography>
            </Stack>

            <WorkScheduleEditor value={schedule} onChange={setSchedule} />
          </Stack>
        </Paper>
      </Stack>
    </Box>
  )
}
