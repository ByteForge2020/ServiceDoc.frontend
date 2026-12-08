import { useMemo } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import type { AppointmentSettings } from '../../../api/appointmentSettingsApi'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { tableBorder } from '../../../theme'
import { closedTimeColor } from '../../jobs/entryAppearance'
import AddIcon from '@mui/icons-material/Add'
import { minutesToLabel, utcIsoToMinutesOfDay } from '../../../utils/timeGrid'
import { layoutOverlappingItems } from '../appointmentLayout'
import {
  DAY_COLUMN_MIN_WIDTH,
  DAY_LABEL_KEYS,
  HEADER_HEIGHT,
  MIN_CARD_HEIGHT,
  PADDING_ROWS,
  SLOT_GUTTER_WIDTH,
  SLOT_HEIGHT_PX,
  TIME_COLUMN_WIDTH,
  WEEKDAY_ORDER,
} from '../gridConstants'
import type { Appointment } from '../types'
import { weekDates } from '../weekUtils'
import { AppointmentCard } from './AppointmentCard'

const FALLBACK_OPENING_MINUTES = 8 * 60
const FALLBACK_CLOSING_MINUTES = 18 * 60
const MINUTES_PER_DAY = 24 * 60

interface AppointmentsWeekGridProps {
  weekStart: string
  settings: AppointmentSettings
  appointments: Appointment[]
  onScheduleSlot: (dateIso: string, minutes: number) => void
  onOpenDetails: (appointment: Appointment) => void
  onEditAppointment: (appointment: Appointment) => void
  onDeleteAppointment: (appointment: Appointment) => void
}

export function AppointmentsWeekGrid({
  weekStart,
  settings,
  appointments,
  onScheduleSlot,
  onOpenDetails,
  onEditAppointment,
  onDeleteAppointment,
}: AppointmentsWeekGridProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()

  const slotMinutes = settings.defaultAppointmentDurationMinutes
  const pxPerMinute = SLOT_HEIGHT_PX / slotMinutes

  const scheduleByDay = useMemo(() => new Map(settings.schedule.map((day) => [day.dayOfWeek, day])), [settings.schedule])

  const { scaleStartMinutes, scaleEndMinutes } = useMemo(() => {
    const enabledDays = settings.schedule.filter((day) => day.isEnabled)
    if (enabledDays.length === 0) {
      return { scaleStartMinutes: FALLBACK_OPENING_MINUTES, scaleEndMinutes: FALLBACK_CLOSING_MINUTES }
    }
    return {
      scaleStartMinutes: Math.min(...enabledDays.map((day) => day.openingTimeMinutes)),
      scaleEndMinutes: Math.max(...enabledDays.map((day) => day.closingTimeMinutes)),
    }
  }, [settings.schedule])

  // A couple of closed rows above and below the working hours (as far as the day allows), for looks only.
  const gridStartMinutes = scaleStartMinutes - Math.min(PADDING_ROWS, Math.floor(scaleStartMinutes / slotMinutes)) * slotMinutes
  const gridEndMinutes =
    scaleEndMinutes + Math.min(PADDING_ROWS, Math.floor((MINUTES_PER_DAY - scaleEndMinutes) / slotMinutes)) * slotMinutes

  const slotCount = Math.max(Math.ceil((gridEndMinutes - gridStartMinutes) / slotMinutes), 1)
  const gridHeight = slotCount * SLOT_HEIGHT_PX
  const slotStarts = useMemo(
    () => Array.from({ length: slotCount }, (_, i) => gridStartMinutes + i * slotMinutes),
    [slotCount, gridStartMinutes, slotMinutes],
  )

  const dates = useMemo(() => weekDates(weekStart), [weekStart])
  const todayIso = DateTime.now().setZone(zone).toISODate()

  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>()
    for (const appointment of appointments) {
      const dateIso = DateTime.fromISO(appointment.scheduledTime, { zone: 'utc' }).setZone(zone).toISODate()
      if (!dateIso) {
        continue
      }
      const existing = map.get(dateIso)
      if (existing) {
        existing.push(appointment)
      } else {
        map.set(dateIso, [appointment])
      }
    }
    return map
  }, [appointments, zone])

  // Appointments that overlap in time share the day's width side by side instead of lying on top of each other.
  const placementsByDate = useMemo(() => {
    const minDurationMinutes = MIN_CARD_HEIGHT / pxPerMinute
    const map = new Map<string, ReturnType<typeof layoutOverlappingItems>>()

    for (const [dateIso, dayItems] of appointmentsByDate) {
      map.set(
        dateIso,
        layoutOverlappingItems(
          dayItems.map((appointment) => {
            const startMinutes = utcIsoToMinutesOfDay(appointment.scheduledTime, zone)
            // A card is never drawn shorter than its minimum height, so it takes that much room when checking overlaps.
            return {
              id: appointment.id,
              startMinutes,
              endMinutes: startMinutes + Math.max(appointment.durationMinutes, minDurationMinutes),
            }
          }),
        ),
      )
    }

    return map
  }, [appointmentsByDate, pxPerMinute, zone])

  return (
    <Box
      sx={{
        overflow: 'auto',
        // What is above the grid is only the app bar: its controls are in it, so the week takes the rest of the window.
        maxHeight: 'calc(100vh - 132px)',
        border: tableBorder,
        borderRadius: '12px',
        backgroundColor: 'background.paper',
      }}
    >
      {/* The row of days stays at the top while the week is scrolled, above the cards (z-index 1) and the time column (3). */}
      <Box sx={{ display: 'flex', minWidth: TIME_COLUMN_WIDTH + DAY_COLUMN_MIN_WIDTH * 7, position: 'sticky', top: 0, zIndex: 5 }}>
        <Box
          sx={{
            width: TIME_COLUMN_WIDTH,
            flexShrink: 0,
            position: 'sticky',
            left: 0,
            zIndex: 4,
            height: HEADER_HEIGHT,
            bgcolor: 'background.default',
            borderRight: '1px solid',
            borderRightColor: 'divider',
            borderBottom: tableBorder,
          }}
        />

        {WEEKDAY_ORDER.map((dayOfWeek, columnIndex) => {
          const date = DateTime.fromISO(dates[columnIndex])
          const isToday = dates[columnIndex] === todayIso
          return (
            <Box
              key={dayOfWeek}
              sx={{
                flex: 1,
                minWidth: DAY_COLUMN_MIN_WIDTH,
                height: HEADER_HEIGHT,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                borderBottom: tableBorder,
                borderLeft: columnIndex > 0 ? '1px solid' : 'none',
                borderLeftColor: 'divider',
                gap: '2px',
                color: isToday ? 'primary.main' : 'text.primary',
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'inherit', lineHeight: 1.2 }}>
                {t(DAY_LABEL_KEYS[dayOfWeek])}
              </Typography>
              <Box
                component="span"
                sx={{
                  minWidth: 28,
                  height: 28,
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: isToday ? 'confirmed.main' : 'transparent',
                  color: isToday ? 'confirmed.contrastText' : 'text.primary',
                }}
              >
                <Typography variant="body1" component="span" sx={{ fontWeight: 600, color: 'inherit', lineHeight: 1 }}>
                  {date.toFormat('d')}
                </Typography>
              </Box>
            </Box>
          )
        })}
      </Box>

      <Box sx={{ display: 'flex', minWidth: TIME_COLUMN_WIDTH + DAY_COLUMN_MIN_WIDTH * 7 }}>
        <Box
          sx={{
            width: TIME_COLUMN_WIDTH,
            flexShrink: 0,
            position: 'sticky',
            left: 0,
            zIndex: 3,
            height: gridHeight,
            bgcolor: 'background.paper',
            borderRight: '1px solid',
            borderColor: 'divider',
          }}
        >
          {slotStarts.map((minutes, rowIndex) => (
            <Box key={minutes} sx={{ height: SLOT_HEIGHT_PX, position: 'relative' }}>
              <Typography
                variant="caption"
                // Centred on its line, except the first one, which would be cut off by the header.
                sx={{ position: 'absolute', top: rowIndex === 0 ? 2 : -8, right: 4, color: 'text.secondary' }}
              >
                {minutesToLabel(minutes)}
              </Typography>
            </Box>
          ))}
        </Box>

        {WEEKDAY_ORDER.map((dayOfWeek, columnIndex) => {
          const dateIso = dates[columnIndex]
          const daySchedule = scheduleByDay.get(dayOfWeek)
          const dayAppointments = appointmentsByDate.get(dateIso) ?? []
          const dayPlacements = placementsByDate.get(dateIso)

          return (
            <Box
              key={dayOfWeek}
              sx={{
                flex: 1,
                minWidth: DAY_COLUMN_MIN_WIDTH,
                height: gridHeight,
                position: 'relative',
                borderLeft: columnIndex > 0 ? '1px solid' : 'none',
                borderColor: 'divider',
                bgcolor: (theme) => (dateIso === todayIso ? alpha(theme.palette.primary.main, 0.04) : 'transparent'),
              }}
            >
              {slotStarts.map((minutes, rowIndex) => {
                const isActive =
                  !!daySchedule?.isEnabled &&
                  minutes >= daySchedule.openingTimeMinutes &&
                  minutes < daySchedule.closingTimeMinutes

                return (
                  <Box
                    key={minutes}
                    sx={{
                      position: 'absolute',
                      top: rowIndex * SLOT_HEIGHT_PX,
                      left: 0,
                      right: 0,
                      height: SLOT_HEIGHT_PX,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      bgcolor: (theme) => (isActive ? 'transparent' : closedTimeColor(theme)),
                      cursor: isActive ? 'pointer' : 'default',
                      '&:hover .schedule-slot-button, &:hover .schedule-slot-gutter': isActive ? { opacity: 1 } : undefined,
                    }}
                    onClick={isActive ? () => onScheduleSlot(dateIso, minutes) : undefined}
                  >
                    {isActive && (
                      <Button
                        className="schedule-slot-button"
                        variant="text"
                        size="small"
                        tabIndex={-1}
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          height: '100%',
                          width: '100%',
                          opacity: 0,
                          borderRadius: 0,
                          minWidth: 0,
                        }}
                      >
                        {t('appointmentsPage.scheduleAppointment')}
                      </Button>
                    )}
                    {isActive && (
                      // The strip cards never cover: a "+" there shows that this slot can take one more appointment.
                      <Box
                        className="schedule-slot-gutter"
                        aria-hidden
                        sx={{
                          position: 'absolute',
                          top: 0,
                          right: 0,
                          bottom: 0,
                          width: SLOT_GUTTER_WIDTH,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'primary.main',
                          opacity: 0,
                          pointerEvents: 'none',
                        }}
                      >
                        <AddIcon fontSize="small" />
                      </Box>
                    )}
                  </Box>
                )
              })}

              {dayAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  pxPerMinute={pxPerMinute}
                  scaleStartMinutes={gridStartMinutes}
                  column={dayPlacements?.get(appointment.id)?.column ?? 0}
                  columnCount={dayPlacements?.get(appointment.id)?.columnCount ?? 1}
                  onOpenDetails={onOpenDetails}
                  onEdit={onEditAppointment}
                  onDelete={onDeleteAppointment}
                />
              ))}
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
