import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import type { DaySchedule } from '../../../api/appointmentSettingsApi'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { AppDatePicker } from '../../../components/form/AppDatePicker'
import { AppTimeField } from '../../../components/form/AppTimeField'
import { useAppointmentSettingsQuery } from '../../settings/appointments/queries'
import { workSpan } from '../entrySegments'
import { useStartInClosedTime } from '../useStartInClosedTime'
import { openHoursOf } from '../workingHours'

interface SlotScheduleFieldsProps {
  startDate: DateTime
  startMinutes: number
  durationMinutes: number
  /** The working hours the end is counted by (the chosen technician's); without them the location's. */
  schedule?: DaySchedule[]
  /** The job is overtime: counted straight through on the clock, the closed time is not skipped. */
  overtime?: boolean
  /** Set by the job popups only (they have the overtime checkbox): a hint then points at it. */
  overtimeHint?: boolean
  /** Shown beside the "ends at" label: a note on why the end is what it is (e.g. a booking that follows overtime work). */
  endNote?: ReactNode
  /**
   * The employees who work in the slot too, each counted by their own hours (a bay booking's form): the bay is held until
   * the last of them is done, so that is the end shown.
   */
  employees?: { name: string; schedule: DaySchedule[] | undefined }[]
  onStartDateChange: (value: DateTime) => void
  onStartMinutesChange: (value: number) => void
  onDurationMinutesChange: (value: number) => void
}

/** "09:30" within the day the start is on, "21 нояб., 09:30" on another one. */
function clockLabel(time: DateTime, startDate: DateTime): string {
  return time.hasSame(startDate, 'day') ? time.toFormat('HH:mm') : time.toFormat('d LLL, HH:mm')
}

/** Start date, start time and duration: the "when" part shared by every form that books time (jobs, bays, appointments). */
export function SlotScheduleFields({
  startDate,
  startMinutes,
  durationMinutes,
  schedule,
  overtime = false,
  overtimeHint = false,
  endNote,
  employees,
  onStartDateChange,
  onStartMinutesChange,
  onDurationMinutesChange,
}: SlotScheduleFieldsProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()
  const { data: settings } = useAppointmentSettingsQuery()

  // The duration counts working hours only, so the closed time (nights, days off) is skipped: the same count as in the
  // calendars and on the server. Work asked for in closed time begins at the next opening.
  const start = startDate.set({ hour: Math.floor(startMinutes / 60), minute: startMinutes % 60, second: 0, millisecond: 0 })
  const hours = schedule ?? settings?.schedule
  const duration = Math.max(durationMinutes, 0)

  // An overtime job is counted straight through from its start, with no limit: the end may be on another day.
  const { end } = overtime ? { end: start.plus({ minutes: duration }) } : workSpan(start, duration, hours, zone)

  // The bay stays taken until the last employee is done; on the clock (overtime) everybody ends together.
  const lastEmployee = overtime
    ? null
    : (employees ?? [])
        .map((employee) => ({ name: employee.name, end: workSpan(start, duration, employee.schedule ?? hours, zone).end }))
        .reduce<{ name: string; end: DateTime } | null>((latest, one) => (!latest || one.end > latest.end ? one : latest), null)
  const heldBy = lastEmployee && lastEmployee.end > end ? lastEmployee : null
  const endsAt = clockLabel(heldBy?.end ?? end, startDate)
  const startsInClosedTime = useStartInClosedTime(startDate, startMinutes, schedule, overtime)

  // A short job (it fits in the open hours of its day) that begins in open hours but runs past closing goes on later:
  // the usual "stay late and finish it" case, where overtime is offered.
  const dayOpen = openHoursOf(hours?.find((day) => day.dayOfWeek === start.weekday % 7))
  const runsPastClosing =
    !overtime &&
    !startsInClosedTime &&
    dayOpen !== null &&
    duration > 0 &&
    duration <= dayOpen.endMinutes - dayOpen.startMinutes &&
    !end.hasSame(start, 'day')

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
          error={startsInClosedTime}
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {t('jobs.addJobModal.endsAt')}
            </Typography>
            {endNote}
          </Box>
          {/* Indented like the digits of the time field above it (its border and padding), so the two times line up. */}
          <Typography
            sx={{ height: 42, display: 'flex', alignItems: 'center', pl: '15px', fontVariantNumeric: 'tabular-nums' }}
          >
            {endsAt}
          </Typography>
        </Stack>
      </Box>

      {heldBy && (
        <Typography variant="caption" sx={{ color: 'text.secondary', mt: -2 }}>
          {t('slotForm.heldUntil', { time: clockLabel(heldBy.end, startDate), name: heldBy.name })}
        </Typography>
      )}

      {startsInClosedTime && (
        <Typography variant="caption" role="alert" sx={{ color: 'error.main', mt: -2 }}>
          {t(`jobs.addJobModal.startClosed.${schedule ? 'employee' : 'shop'}${overtimeHint ? 'WithOvertime' : ''}`, {
            overtime: t('overtime.label'),
          })}
        </Typography>
      )}

      {runsPastClosing && overtimeHint && (
        <Typography variant="caption" sx={{ color: 'warning.dark', mt: -2 }}>
          {t('overtime.suggest', { time: clockLabel(end, startDate), overtime: t('overtime.label') })}
        </Typography>
      )}
    </>
  )
}
