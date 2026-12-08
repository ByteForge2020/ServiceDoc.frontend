import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { AxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import type { AppointmentSettings } from '../../../api/appointmentSettingsApi'
import { extractErrorMessage } from '../../../api/errorMessage'
import { FormSelect, type FormSelectOption } from '../../../components/form/FormSelect'
import { useToasters } from '../../../app/toasters/useToasters'
import { useUnsavedChanges } from '../settingsSaveContext'
import { SettingsSaveButton } from '../SettingsSaveSlot'
import { NumberingSettingsCard } from '../numbering/NumberingSettingsCard'
import {
  buildNumberingUpdate,
  isNumberingDirty,
  isStartMissing,
  numberingToFormState,
} from '../numbering/numberingForm'
import { useAppointmentSettingsQuery, useUpdateAppointmentSettingsMutation } from './queries'

const FORM_ID = 'appointment-settings-form'
const DURATION_OPTIONS_MINUTES = [5, 10, 15, 20, 30, 45, 60, 90, 120]

/** The appointment settings; the shop's working hours live in the location info tab. */
export function AppointmentsTab() {
  const { data } = useAppointmentSettingsQuery()

  if (!data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return <AppointmentSettingsForm settings={data} />
}

function AppointmentSettingsForm({ settings }: { settings: AppointmentSettings }) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const mutation = useUpdateAppointmentSettingsMutation()
  const numbering = settings.numbering

  const [duration, setDuration] = useState(settings.defaultAppointmentDurationMinutes)
  const [numberingForm, setNumberingForm] = useState(() => numberingToFormState(numbering))
  const [startRefused, setStartRefused] = useState(false)

  const invalid = isStartMissing(numberingForm)
  const dirty =
    duration !== settings.defaultAppointmentDurationMinutes || isNumberingDirty(numberingForm, numbering)


  useUnsavedChanges(dirty)

  const durationOptions: FormSelectOption<number>[] = DURATION_OPTIONS_MINUTES.map((minutes) => ({
    value: minutes,
    label: t('appointments.durationOptionLabel', { minutes }),
  }))

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!dirty || invalid || mutation.isPending) {
      return
    }

    setStartRefused(false)

    mutation.mutate(
      { defaultAppointmentDurationMinutes: duration, numbering: buildNumberingUpdate(numberingForm, numbering) },
      {
        onSuccess: () => toasters.success(t('appointments.saveSuccess')),
        onError: (error) => {
          if (error instanceof AxiosError && error.response?.status === 409) {
            setStartRefused(true)
            return
          }

          toasters.error(extractErrorMessage(error, t('appointments.saveError')))
        },
      },
    )
  }

  return (
    <Box component="form" id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <SettingsSaveButton
        form={FORM_ID}
        label={t('appointments.saveLabel')}
        disabled={!dirty || invalid}
        loading={mutation.isPending}
      />
      <Stack spacing={3}>
        <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
          <Stack spacing={3}>
            <Typography variant="h3" component="h2">
              {t('appointments.defaultDurationTitle')}
            </Typography>
            {/* The width limit is the select's, not the card's: on the whole card it wrapped the title onto two lines. */}
            <Box sx={{ maxWidth: 320 }}>
              <FormSelect
                label={t('appointments.defaultDurationLabel')}
                value={duration}
                onChange={(minutes) => setDuration((previous) => (minutes !== '' ? minutes : previous))}
                options={durationOptions}
                required
              />
            </Box>
          </Stack>
        </Paper>

        <NumberingSettingsCard
          kind="appointment"
          form={numberingForm}
          onChange={(form) => {
            setNumberingForm(form)
            setStartRefused(false)
          }}
          saved={numbering}
          startRefused={startRefused}
        />
      </Stack>
    </Box>
  )
}
