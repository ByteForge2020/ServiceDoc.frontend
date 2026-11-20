import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { AppDatePicker } from '../../../components/form/AppDatePicker'
import { AppTimeField } from '../../../components/form/AppTimeField'

interface SlotScheduleFieldsProps {
  startDate: DateTime
  startMinutes: number
  durationMinutes: number
  onStartDateChange: (value: DateTime) => void
  onStartMinutesChange: (value: number) => void
  onDurationMinutesChange: (value: number) => void
}

function pad2(value: number): string {
  return value.toString().padStart(2, '0')
}

/** Start date, start time and duration: the "when" part shared by every form that books time (jobs, bays, appointments). */
export function SlotScheduleFields({
  startDate,
  startMinutes,
  durationMinutes,
  onStartDateChange,
  onStartMinutesChange,
  onDurationMinutesChange,
}: SlotScheduleFieldsProps) {
  const { t } = useTranslation()

  const endMinutes = startMinutes + durationMinutes
  const endsAt = `${pad2(Math.floor(endMinutes / 60) % 24)}:${pad2(endMinutes % 60)}${endMinutes >= 24 * 60 ? ' (+1)' : ''}`

  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <AppDatePicker
          label={t('jobs.addJobModal.startDate')}
          value={startDate}
          onChange={(value) => value && onStartDateChange(value)}
          format="dd.MM.yyyy"
          required
        />
        <AppTimeField
          label={t('jobs.addJobModal.startHour')}
          value={startMinutes}
          onChange={onStartMinutesChange}
          stepMinutes={5}
          required
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <AppTimeField
          kind="duration"
          label={t('jobs.addJobModal.scheduledDuration')}
          value={durationMinutes}
          onChange={onDurationMinutesChange}
          stepMinutes={15}
          required
        />
        {/* What the start and the duration make: the time the booking ends at, so it needs no counting in the head. */}
        <Stack spacing={1}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {t('jobs.addJobModal.endsAt')}
          </Typography>
          {/* Indented like the digits of the time field above it (its border and padding), so the two times line up. */}
          <Typography
            sx={{ height: 42, display: 'flex', alignItems: 'center', pl: '15px', fontVariantNumeric: 'tabular-nums' }}
          >
            {endsAt}
          </Typography>
        </Stack>
      </Box>
    </>
  )
}
