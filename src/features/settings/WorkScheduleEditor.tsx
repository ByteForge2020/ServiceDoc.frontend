import { Fragment } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { DaySchedule } from '../../api/appointmentSettingsApi'
import { AppTimeField } from '../../components/form/AppTimeField'
import { ToggleSwitch } from '../../components/form/ToggleSwitch'
import { DAY_LABEL_KEYS, WEEKDAY_ORDER } from '../appointments/gridConstants'
import { hasInvalidDay, updateScheduleDay } from './workSchedule'

interface WorkScheduleEditorProps {
  value: DaySchedule[]
  onChange: (value: DaySchedule[]) => void
  /** Shows the hours but takes no changes (e.g. an employee who works by the location's hours). */
  disabled?: boolean
}

/**
 * The seven days of a working week: for each a switch (works that day) and the opening and closing time. Shared by the
 * location's working hours and an employee's own.
 */
export function WorkScheduleEditor({ value, onChange, disabled = false }: WorkScheduleEditorProps) {
  const { t } = useTranslation()

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '200px 1fr 1fr',
          columnGap: 3,
          rowGap: 2,
          alignItems: 'center',
        }}
      >
        <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
          {t('locationInfo.weekdaysLabel')}
        </Typography>
        <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
          {t('locationInfo.openingTimeLabel')}
        </Typography>
        <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
          {t('locationInfo.closingTimeLabel')}
        </Typography>

        {WEEKDAY_ORDER.map((dayOfWeek) => {
          const day = value.find((d) => d.dayOfWeek === dayOfWeek)
          if (!day) {
            return null
          }

          return (
            <Fragment key={dayOfWeek}>
              <ToggleSwitch
                checked={day.isEnabled}
                disabled={disabled}
                onChange={(isEnabled) => onChange(updateScheduleDay(value, dayOfWeek, { isEnabled }))}
                label={t(DAY_LABEL_KEYS[dayOfWeek])}
              />
              <AppTimeField
                value={day.openingTimeMinutes}
                onChange={(minutes) => onChange(updateScheduleDay(value, dayOfWeek, { openingTimeMinutes: minutes }))}
                disabled={disabled || !day.isEnabled}
              />
              <AppTimeField
                value={day.closingTimeMinutes}
                onChange={(minutes) => onChange(updateScheduleDay(value, dayOfWeek, { closingTimeMinutes: minutes }))}
                disabled={disabled || !day.isEnabled}
              />
            </Fragment>
          )
        })}
      </Box>

      {!disabled && hasInvalidDay(value) && (
        <Typography variant="caption" sx={{ color: 'error.main' }}>
          {t('locationInfo.invalidRange')}
        </Typography>
      )}
    </>
  )
}
