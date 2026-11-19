import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import Typography from '@mui/material/Typography'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import type { AppointmentSettings } from '../../../api/appointmentSettingsApi'
import { AppDatePicker } from '../../../components/form/AppDatePicker'
import { minutesToLabel } from '../../../utils/timeGrid'
import { formatWeekdayDate } from '../appointmentFormat'

interface AppointmentTimeSectionProps {
  date: DateTime | null
  onDateChange: (value: DateTime | null) => void
  minutes: number | null
  onMinutesChange: (value: number) => void
  settings: AppointmentSettings
}

export function AppointmentTimeSection({
  date,
  onDateChange,
  minutes,
  onMinutesChange,
  settings,
}: AppointmentTimeSectionProps) {
  const { t, i18n } = useTranslation()

  const slotMinutes = settings.defaultAppointmentDurationMinutes
  const daySchedule = date ? settings.schedule.find((d) => d.dayOfWeek === date.weekday % 7) : undefined

  const slots: number[] = []
  if (daySchedule?.isEnabled) {
    for (
      let start = daySchedule.openingTimeMinutes;
      start + slotMinutes <= daySchedule.closingTimeMinutes;
      start += slotMinutes
    ) {
      slots.push(start)
    }
  }

  const dateLabel = date?.isValid ? formatWeekdayDate(date, i18n.language) : null

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '260px minmax(0, 1fr)' }, gap: 4, alignItems: 'start' }}>
      <Stack spacing={1}>
        <AppDatePicker label={t('appointmentForm.selectDate')} value={date} onChange={onDateChange} required />
        {/* The picker's dd/MM/yy is easy to misread: spell the day out. */}
        {dateLabel && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {dateLabel}
          </Typography>
        )}
      </Stack>

      {/* A thin rule keeps the date and its free times apart on a wide screen. */}
      <Stack spacing={1} sx={{ borderLeft: { xs: 0, md: 1 }, borderColor: 'divider', pl: { xs: 0, md: 4 } }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
          {t('appointmentForm.selectTime')}
          <Box component="span" sx={{ color: 'error.main' }}>
            {' *'}
          </Box>
        </Typography>

        {!date && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('appointmentForm.selectDateFirst')}
          </Typography>
        )}

        {date && slots.length === 0 && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('appointmentForm.noSlots')}
          </Typography>
        )}

        {slots.length > 0 && (
          <Box
            role="group"
            aria-label={t('appointmentForm.selectTime')}
            sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(124px, 1fr))', gap: 1 }}
          >
            {slots.map((start) => (
              <ToggleButton
                key={start}
                value={start}
                selected={minutes === start}
                onClick={() => onMinutesChange(start)}
                sx={{
                  height: 40,
                  borderRadius: '10px',
                  border: '1px solid',
                  borderColor: 'divider',
                  fontVariantNumeric: 'tabular-nums',
                  whiteSpace: 'nowrap',
                  '&:hover': { borderColor: 'text.secondary' },
                  '&.Mui-selected': { borderColor: 'primary.main', '&:hover': { borderColor: 'primary.dark' } },
                  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.dark', outlineOffset: 2 },
                }}
              >
                {minutesToLabel(start)} – {minutesToLabel(start + slotMinutes)}
              </ToggleButton>
            ))}
          </Box>
        )}
      </Stack>
    </Box>
  )
}
