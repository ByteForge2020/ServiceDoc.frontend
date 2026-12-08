import { useMemo, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { extractErrorMessage } from '../../api/errorMessage'
import { useConfirm } from '../../app/confirm/useConfirm'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { useToasters } from '../../app/toasters/useToasters'
import { DateNavButton } from '../../components/DateNavButton'
import { AppBarActions } from '../../components/layout/AppBarActions'
import { MultiSelectFilter, type FilterOption } from '../../components/MultiSelectFilter'
import { localDateAndMinutesToUtcIso } from '../../utils/timeGrid'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import { AppointmentDetailsDialog } from './components/AppointmentDetailsDialog'
import { AppointmentsWeekGrid } from './components/AppointmentsWeekGrid'
import { APPOINTMENT_STATUSES, APPOINTMENT_STATUS_COLOR, APPOINTMENT_STATUS_LABEL_KEY } from './appointmentStatus'
import { useAppointmentsQuery, useDeleteAppointmentMutation } from './queries'
import type { Appointment, AppointmentStatus } from './types'
import { formatWeekRangeCompact, mondayOfWeek } from './weekUtils'

// The status filter and "New appointment" are the same width, so the two stand as one block in the app bar.
const ACTION_WIDTH_PX = 200

export function AppointmentsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const zone = useShopTimeZone()
  const toasters = useToasters()
  const confirm = useConfirm()
  const deleteMutation = useDeleteAppointmentMutation()

  const [weekStart, setWeekStart] = useState(() => mondayOfWeek(DateTime.local()).toISODate()!)
  // The statuses the week shows; none picked means all of them.
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus[]>([])
  // Only the id is kept: the dialog shows the appointment as the list currently has it, so that work scheduled from
  // the dialog appears in it without reopening.
  const [detailsAppointmentId, setDetailsAppointmentId] = useState<string | null>(null)

  const { from, to } = useMemo(
    () => ({
      from: localDateAndMinutesToUtcIso(weekStart, 0, zone),
      to: localDateAndMinutesToUtcIso(weekStart, 7 * 24 * 60, zone),
    }),
    [weekStart, zone],
  )

  const { data: settings, isPending: isSettingsPending } = useAppointmentSettingsQuery()
  const { data: appointments, isPending: isAppointmentsPending } = useAppointmentsQuery(from, to)
  const detailsAppointment = appointments?.find((appointment) => appointment.id === detailsAppointmentId) ?? null
  const visibleAppointments = useMemo(
    () =>
      statusFilter.length === 0
        ? (appointments ?? [])
        : (appointments ?? []).filter((appointment) => statusFilter.includes(appointment.status)),
    [appointments, statusFilter],
  )
  // Each status keeps its colour from the calendar cards' bar, as a dot.
  const statusOptions = useMemo<FilterOption[]>(
    () =>
      APPOINTMENT_STATUSES.map((status) => ({
        id: status,
        name: t(APPOINTMENT_STATUS_LABEL_KEY[status]),
        color: APPOINTMENT_STATUS_COLOR[status],
      })),
    [t],
  )

  function handlePrevWeek() {
    setWeekStart(DateTime.fromISO(weekStart).minus({ weeks: 1 }).toISODate()!)
  }

  function handleNextWeek() {
    setWeekStart(DateTime.fromISO(weekStart).plus({ weeks: 1 }).toISODate()!)
  }

  function handleToday() {
    setWeekStart(mondayOfWeek(DateTime.local()).toISODate()!)
  }

  function handleScheduleSlot(dateIso: string, minutes: number) {
    navigate('/appointments/new', { state: { dateIso, minutes } })
  }

  function handleEditAppointment(appointment: Appointment) {
    navigate(`/appointments/${appointment.id}`)
  }

  async function handleDeleteAppointment(appointment: Appointment) {
    const confirmed = await confirm({
      message: t('appointmentsPage.card.deleteConfirmMessage', { number: appointment.number }),
      confirmLabel: t('appointmentsPage.card.deleteAppointment'),
      destructive: true,
    })

    if (!confirmed) {
      return
    }

    deleteMutation.mutate(appointment.id, {
      onSuccess: () => {
        toasters.success(t('appointmentsPage.card.deleteSuccess'))
      },
      onError: (error) => {
        toasters.error(extractErrorMessage(error, t('appointmentsPage.card.deleteError')))
      },
    })
  }

  const isLoading = isSettingsPending || isAppointmentsPending || !settings

  return (
    <Stack spacing={3}>
      {/* Everything above the week lives in the app bar, as in the occupancy calendar: the week's steps, "Today" and the
          week at the left; the status filter and the page's action at the right. The week gets all the height. */}
      <AppBarActions placement="start">
        <Stack direction="row" sx={{ alignItems: 'center', columnGap: 2 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <IconButton onClick={handlePrevWeek} aria-label={t('appointmentsPage.prevWeekAria')}>
              <ChevronLeftIcon />
            </IconButton>
            <IconButton onClick={handleNextWeek} aria-label={t('appointmentsPage.nextWeekAria')}>
              <ChevronRightIcon />
            </IconButton>
          </Stack>
          <Button variant="outlined" onClick={handleToday}>
            {t('appointmentsPage.today')}
          </Button>
          <DateNavButton
            value={DateTime.fromISO(weekStart, { zone: 'utc' })}
            onChange={(value) => setWeekStart(mondayOfWeek(value).toISODate()!)}
            ariaLabel={t('appointmentsPage.pickWeekAria')}
            label={formatWeekRangeCompact(weekStart)}
          />
        </Stack>
      </AppBarActions>

      <AppBarActions>
        <Stack direction="row" sx={{ alignItems: 'center', columnGap: 2 }}>
          <MultiSelectFilter
            ariaLabel={t('appointmentsPage.filter.statusAria')}
            allLabel={t('appointmentsPage.filter.allStatuses')}
            options={statusOptions}
            selectedIds={statusFilter}
            onChange={(ids) => setStatusFilter(ids as AppointmentStatus[])}
            width={ACTION_WIDTH_PX}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/appointments/new')}
            sx={{ width: ACTION_WIDTH_PX }}
          >
            {t('appointmentsPage.newAppointment')}
          </Button>
        </Stack>
      </AppBarActions>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <AppointmentsWeekGrid
          weekStart={weekStart}
          settings={settings}
          appointments={visibleAppointments}
          onScheduleSlot={handleScheduleSlot}
          onOpenDetails={(appointment) => setDetailsAppointmentId(appointment.id)}
          onEditAppointment={handleEditAppointment}
          onDeleteAppointment={handleDeleteAppointment}
        />
      )}

      {detailsAppointment && (
        <AppointmentDetailsDialog appointment={detailsAppointment} onClose={() => setDetailsAppointmentId(null)} />
      )}
    </Stack>
  )
}
