import { useCallback } from 'react'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useConfirmChoice } from '../../app/confirm/useConfirm'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import { workResumeAt, workSpan } from './entrySegments'
import type { CalendarEntry } from './types'
import { useTechnicianSchedules } from './useTechnicianSchedules'
import { isOpenAt, openHoursOf } from './workingHours'

/** What the user chose for a job dropped so that it runs past closing: keep it as it is, make it overtime, or not move it. */
export type OvertimeDropChoice = 'keep' | 'overtime' | 'cancel'

const WITH_DATE = 'd LLL, HH:mm'

/**
 * Asks, when a job is dropped on a new time, whether to make it overtime: only for a short job (it fits into the open
 * hours of its day) that starts in open hours but would run past closing and go on the next working day. Overtime jobs,
 * long jobs and drops that stay inside the day are not asked about: they answer 'keep' at once.
 */
export function useOvertimeDropConfirm() {
  const { t } = useTranslation()
  const choose = useConfirmChoice()
  const zone = useShopTimeZone()
  const { data: settings } = useAppointmentSettingsQuery()
  const rowSchedules = useTechnicianSchedules()

  return useCallback(
    async (entry: CalendarEntry, rowId: string, scheduledTime: string): Promise<OvertimeDropChoice> => {
      const schedule = rowSchedules?.get(rowId) ?? settings?.schedule

      if (entry.isOvertime || !schedule) {
        return 'keep'
      }

      const start = DateTime.fromISO(scheduledTime, { zone: 'utc' }).setZone(zone)
      // Sunday is 0 in the settings; luxon counts it as 7.
      const open = openHoursOf(schedule.find((day) => day.dayOfWeek === start.weekday % 7))

      if (!open || !isOpenAt(open, start.hour * 60 + start.minute)) {
        return 'keep'
      }

      // A job longer than the open hours of its day goes over several days anyway: it is not asked about.
      if (entry.scheduledDurationMinutes > open.endMinutes - open.startMinutes) {
        return 'keep'
      }

      const span = workSpan(start, entry.scheduledDurationMinutes, schedule, zone)
      const resume = workResumeAt(start, entry.scheduledDurationMinutes, schedule, zone)

      if (!resume || span.end.hasSame(span.begin, 'day')) {
        return 'keep'
      }

      const overtimeEnd = start.plus({ minutes: entry.scheduledDurationMinutes })
      const time = resume.toFormat(WITH_DATE)

      const choice = await choose({
        title: t('overtime.dropTitle'),
        message: t('overtime.dropMessage', {
          time,
          overtimeEnd: overtimeEnd.toFormat(overtimeEnd.hasSame(start, 'day') ? 'HH:mm' : WITH_DATE),
        }),
        confirmLabel: t('overtime.dropKeep', { time }),
        alternativeLabel: t('overtime.dropMake'),
      })

      return choice === 'confirm' ? 'keep' : choice === 'alternative' ? 'overtime' : 'cancel'
    },
    [t, choose, zone, settings?.schedule, rowSchedules],
  )
}
