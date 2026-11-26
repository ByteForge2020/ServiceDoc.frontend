import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { DaySchedule } from '../../../../api/appointmentSettingsApi'
import { WorkScheduleEditor } from '../../WorkScheduleEditor'
import { shownScheduleDays, type EmployeeScheduleFormState } from '../scheduleForm'

interface EmployeeScheduleSectionProps {
  value: EmployeeScheduleFormState
  onChange: (value: EmployeeScheduleFormState) => void
  /** The location's working hours (undefined while they load). */
  shopSchedule: DaySchedule[] | undefined
}

/** The employee's working hours: those of the location (the switch is on, nothing to edit) or their own. */
export function EmployeeScheduleSection({ value, onChange, shopSchedule }: EmployeeScheduleSectionProps) {
  const { t } = useTranslation()
  const shown = shownScheduleDays(value, shopSchedule)

  function handleSwitch(useShopSchedule: boolean) {
    // Turning it off starts from the employee's own days, or from a copy of the location's.
    onChange({ useShopSchedule, days: useShopSchedule ? value.days : (value.days ?? shopSchedule ?? null) })
  }

  return (
    <Stack spacing={3}>
      <Stack spacing={1}>
        <Typography variant="h3" component="h2">
          {t('teamMemberForm.schedule.title')}
        </Typography>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Switch
            checked={value.useShopSchedule}
            onChange={(event) => handleSwitch(event.target.checked)}
            slotProps={{ input: { 'aria-label': t('teamMemberForm.schedule.followsLocation') } }}
          />
          <Typography variant="body1">{t('teamMemberForm.schedule.followsLocation')}</Typography>
        </Stack>

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t(value.useShopSchedule ? 'teamMemberForm.schedule.hintFollows' : 'teamMemberForm.schedule.hintOwn')}
        </Typography>
      </Stack>

      {shown ? (
        <WorkScheduleEditor
          value={shown}
          onChange={(days) => onChange({ ...value, days })}
          disabled={value.useShopSchedule}
        />
      ) : (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}
    </Stack>
  )
}
